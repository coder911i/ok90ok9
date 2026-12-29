import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import { StoreDatabase } from './server/db.ts';
import { createApiV1Router } from './server/routes/apiV1.ts';
import { getHostingerBaseUrl, syncFromHostinger } from './server/services/hostingerBridge.ts';
import { resolveUploadsDir } from './server/utils/env.ts';
import { logEvent } from './server/utils/logger.ts';
import { createRateLimiter } from './server/utils/rateLimit.ts';
import { handleGeminiChat } from './server/routes/geminiChat.ts';
import { exportSqliteToTurso } from './server/utils/tursoBackup.ts';

export async function createApp(options?: { dbPath?: string; attachVite?: boolean; syncHostinger?: boolean }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline HTTP security headers (omit X-Frame-Options for embedded iframe previews)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https');
    if (isHttps && process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });
  app.use(
    express.json({
      limit: '12mb',
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: true, limit: '4mb' }));

  const allowedOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (allowedOrigins.length > 0) {
    app.use((req, res, next) => {
      const origin = req.headers.origin;
      if (origin && allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      }
      if (req.method === 'OPTIONS') {
        res.sendStatus(204);
        return;
      }
      next();
    });
  }

  const store = new StoreDatabase(options?.dbPath);

  // Serve uploaded studio media assets safely (Hostinger path if writable, else ./uploads/studio)
  const uploadsDir = resolveUploadsDir();
  app.use('/uploads/studio', express.static(uploadsDir));

  // Proxy /uploads/* assets seamlessly from live Hostinger backend when not local (path traversal guarded)
  app.use('/uploads', async (req, res, next) => {
    try {
      const normalized = path.posix.normalize(req.path || '/');
      if (!normalized.startsWith('/') || normalized.includes('..') || normalized.includes('\\')) {
        res.status(400).send('Invalid asset path');
        return;
      }
      const upstream = `${getHostingerBaseUrl()}/uploads${normalized}`;
      const r = await fetch(upstream, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) {
        next();
        return;
      }
      const ct = r.headers.get('content-type');
      if (ct) res.setHeader('Content-Type', ct);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      const buf = Buffer.from(await r.arrayBuffer());
      res.send(buf);
    } catch {
      next();
    }
  });

  if (options?.syncHostinger) {
    void syncFromHostinger(store);
  }

  // Mount full backend API
  const chatRateLimit = createRateLimiter({ windowMs: 5 * 60_000, max: 30, keyPrefix: 'chat' });
  app.use('/api/v1', createApiV1Router(store));
  app.post('/api/v1/gemini-chat', chatRateLimit, handleGeminiChat);

  const useVite = options?.attachVite ?? process.env.NODE_ENV !== 'production';
  if (useVite) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Structured global error handler (never expose internal stack traces to clients)
  app.use((err: Error & { status?: number; type?: string }, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
    logEvent('error', 'unhandled_request_error', {
      method: req.method,
      path: req.path,
      status,
      type: err.type,
      message: err.message,
    });
    if (res.headersSent) return;
    res.status(status).json({
      success: false,
      message: status === 413 ? 'Request payload too large.' : status < 500 ? err.message : 'Internal server error.',
    });
  });

  // Scheduled remote backup to Turso (disaster recovery only — never overwrites production SQLite).
  // Runs only when TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are configured.
  if (process.env.NODE_ENV === 'production' && process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
    const backupIntervalMs = Number(process.env.SQLITE_TURSO_BACKUP_INTERVAL_MS || 24 * 60 * 60 * 1000);
    setInterval(async () => {
      try {
        const result = await exportSqliteToTurso(store);
        if (result.ok) {
          logEvent('info', 'turso_scheduled_backup', {
            exportedTables: result.exportedTables,
            note: 'SQLite physical backup exported to Turso (disaster recovery replica). Production SQLite unchanged.',
          });
        } else {
          logEvent('warn', 'turso_scheduled_backup_failed', { error: result.error });
        }
      } catch (err) {
        logEvent('error', 'turso_scheduled_backup_error', {
          message: err instanceof Error ? err.message : 'Unknown Turso scheduled backup error',
        });
      }
    }, backupIntervalMs).unref();
    logEvent('info', 'turso_scheduled_backup_armed', {
      intervalMs: backupIntervalMs,
      note: 'Scheduled SQLite -> Turso backup armed. Export-only; production SQLite is never overwritten.',
    });
  }

  return { app, store };
}

// Start HTTP server when invoked directly as entrypoint (`tsx server.ts` or `node server.ts`)
const isMainModule =
  Boolean(process.argv[1]) &&
  (import.meta.url === `file://${path.resolve(process.argv[1])}` || process.argv[1].endsWith('server.ts'));

if (isMainModule) {
  const port = Number(process.env.PORT || 3000);
  const { app } = await createApp({ syncHostinger: true });
  app.listen(port, '0.0.0.0', () => {
    console.log(`Astro Logical full-stack server running on http://0.0.0.0:${port}`);
  });
}
