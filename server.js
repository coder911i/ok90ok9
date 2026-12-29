import "dotenv/config";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import express from "express";
import { StoreDatabase } from "./server/db.js";
import { createApiV1Router } from "./server/routes/apiV1.js";
import { getHostingerBaseUrl, isHostingerBridgeConfigured, syncFromHostinger } from "./server/services/hostingerBridge.js";
import { getTursoConfig } from "./server/services/tursoSync.js";
import { isRealEnvValue, resolveUploadsDir } from "./server/utils/env.js";
import { logEvent } from "./server/utils/logger.js";
import { createRateLimiter } from "./server/utils/rateLimit.js";
import { handleGeminiChat } from "./server/routes/geminiChat.js";
import { assertProductionJwtSecret } from "./server/utils/auth.js";
async function createApp(options) {
  assertProductionJwtSecret();
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    const isHttps = req.secure || String(req.headers["x-forwarded-proto"] || "").includes("https");
    if (isHttps && process.env.NODE_ENV === "production") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });
  // Hard block all private files, databases, backups, source, docs, exports, and /@fs/ bypass variants in BOTH dev and production.
  const SENSITIVE_PREFIXES = [
    "/data",
    "/exports",
    "/server",
    "/scripts",
    "/docs",
    "/.git",
    "/.env",
    "/.aistudio",
    "/design",
    "/ecosystem.config"
  ];
  const SENSITIVE_EXT_RE = /\.(?:db|db-wal|db-shm|sqlite|sqlite3|sql|bak|pem|key|crt|env|log)$/i;
  const isBlockedPrivatePath = (rawUrl) => {
    let candidate = String(rawUrl || "").split("?")[0].split("#")[0];
    // Decode up to 3 times to catch double/triple percent-encoding tricks.
    for (let i = 0; i < 3; i++) {
      try {
        const next = decodeURIComponent(candidate);
        if (next === candidate) break;
        candidate = next;
      } catch {
        return true;
      }
    }
    const lower = candidate.replace(/\\/g, "/").replace(/\/{2,}/g, "/").toLowerCase();
    // Normalize dot segments to block /assets/../../data/store.db tricks.
    const norm = path.posix.normalize(lower.startsWith("/") ? lower : `/${lower}`);
    const checkList = [lower, norm];
    for (const p of checkList) {
      if (p.includes("\0")) return true;
      if (p.startsWith("/@fs/") || p.startsWith("/@id/") && p.includes("..")) {
        const fsTarget = p.replace(/^\/@fs\//, "/");
        if (
          /\/(data|backups|exports|server|scripts|docs|design|\.git|\.aistudio)(\/|$)/i.test(fsTarget) ||
          /\/\.env/i.test(fsTarget) ||
          SENSITIVE_EXT_RE.test(fsTarget)
        ) {
          return true;
        }
      }
      if (SENSITIVE_EXT_RE.test(p)) return true;
      if (/^\/assets\/aistudio\/.*\.pdf$/i.test(p)) return true;
      if (/\/\.env(\b|\/|\.)/i.test(p)) return true;
      if (/\/package(-lock)?\.json$/i.test(p) || /\/bun\.lock$/i.test(p)) return true;
      for (const prefix of SENSITIVE_PREFIXES) {
        if (p === prefix || p.startsWith(`${prefix}/`) || p.startsWith(`${prefix}.`)) {
          return true;
        }
      }
    }
    return false;
  };
  app.use((req, res, next) => {
    if (isBlockedPrivatePath(req.originalUrl || req.url || req.path)) {
      res.status(403).type("text/plain").send("Forbidden");
      return;
    }
    next();
  });
  // Fast zero-dependency gzip compression for JSON, HTML, JS, CSS, SVG, and XML payloads >= 1KB
  app.use((req, res, next) => {
    const acceptEnc = String(req.headers["accept-encoding"] || "");
    if (!/\bgzip\b/i.test(acceptEnc) || req.method === "HEAD") {
      next();
      return;
    }
    const origSend = res.send.bind(res);
    res.send = (body) => {
      if (res.headersSent || res.getHeader("Content-Encoding")) {
        return origSend(body);
      }
      const raw = Buffer.isBuffer(body)
        ? body
        : typeof body === "string"
          ? Buffer.from(body)
          : null;
      const contentType = String(res.getHeader("Content-Type") || "");
      const compressible =
        /^(text\/|application\/(?:json|javascript|xml|xhtml\+xml)|image\/svg\+xml)/i.test(contentType) ||
        (!contentType && typeof body === "string");
      if (!raw || !compressible || raw.byteLength < 1024) {
        return origSend(body);
      }
      zlib.gzip(raw, { level: 6 }, (err, zipped) => {
        if (err || res.headersSent || zipped.byteLength >= raw.byteLength) {
          if (!res.headersSent) origSend(body);
          return;
        }
        res.setHeader("Content-Encoding", "gzip");
        res.setHeader("Vary", "Accept-Encoding");
        res.setHeader("Content-Length", String(zipped.byteLength));
        origSend(zipped);
      });
      return res;
    };
    next();
  });
  app.use(
    express.json({
      limit: "12mb",
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      }
    })
  );
  app.use(express.urlencoded({ extended: true, limit: "4mb" }));
  const normalizeOrigin = (val) =>
    String(val || "")
      .trim()
      .replace(/^["']|["']$/g, "")
      .replace(/\/+$/, "")
      .toLowerCase();
  const envOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);
  const defaultStorefrontOrigins =
    process.env.NODE_ENV === "production"
      ? [
          "https://vaidikvidhya.com",
          "https://www.vaidikvidhya.com",
          "https://astrologicalsolutions.in",
          "https://www.astrologicalsolutions.in"
        ]
      : [];
  const allowedOrigins = Array.from(new Set([...envOrigins, ...defaultStorefrontOrigins]));
  if (allowedOrigins.length > 0) {
    app.use((req, res, next) => {
      const rawOrigin = req.headers.origin;
      const normalizedOrigin = normalizeOrigin(rawOrigin);
      if (rawOrigin && allowedOrigins.includes(normalizedOrigin)) {
        res.setHeader("Access-Control-Allow-Origin", rawOrigin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader(
          "Access-Control-Allow-Headers",
          "Content-Type, Authorization, X-Order-Key, X-Setup-Secret, X-Requested-With"
        );
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
        res.setHeader("Access-Control-Max-Age", "86400");
      }
      if (req.method === "OPTIONS") {
        res.sendStatus(204);
        return;
      }
      next();
    });
  }
  const tursoConfigured = Boolean(getTursoConfig()) && !options?.dbPath;
  const store = new StoreDatabase(options?.dbPath, { deferSeed: tursoConfigured });
  if (tursoConfigured) {
    await store.initTursoFromEnv();
    logEvent("info", "turso_sync_initialized", { host: store.tursoHostLabel });
  }
  if (
    process.env.NODE_ENV === "production" &&
    !isRealEnvValue(process.env.ADMIN_PASSCODE) &&
    !isRealEnvValue(process.env.ADMIN_BOOTSTRAP_SECRET)
  ) {
    logEvent("warn", "admin_bootstrap_secret_missing_in_production", {
      message:
        "Neither ADMIN_PASSCODE nor ADMIN_BOOTSTRAP_SECRET is set. /auth/admin/bootstrap is disabled in production until ADMIN_BOOTSTRAP_SECRET (16+ chars) or ADMIN_PASSCODE is configured."
    });
  }
  const uploadsDir = resolveUploadsDir();
  app.use(
    "/uploads/studio",
    express.static(uploadsDir, {
      etag: true,
      maxAge: "7d",
      setHeaders: (res) => {
        res.setHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");
      }
    })
  );
  app.use("/uploads", async (req, res, next) => {
    try {
      const normalized = path.posix.normalize(req.path || "/");
      if (!normalized.startsWith("/") || normalized.includes("..") || normalized.includes("\\")) {
        res.status(400).send("Invalid asset path");
        return;
      }
      if (!isHostingerBridgeConfigured()) {
        next();
        return;
      }
      const upstream = `${getHostingerBaseUrl()}/uploads${normalized}`;
      const r = await fetch(upstream, { signal: AbortSignal.timeout(8e3) });
      if (!r.ok) {
        next();
        return;
      }
      const ct = r.headers.get("content-type");
      if (ct) res.setHeader("Content-Type", ct);
      res.setHeader("Cache-Control", "public, max-age=86400");
      const buf = Buffer.from(await r.arrayBuffer());
      res.send(buf);
    } catch {
      next();
    }
  });
  if (options?.syncHostinger && isHostingerBridgeConfigured()) {
    void syncFromHostinger(store).then(async () => {
      if (store.isTursoActive) {
        try {
          await store.flushToTurso();
        } catch (err) {
          logEvent("error", "turso_hostinger_flush_failed", {
            message: err instanceof Error ? err.message : String(err)
          });
        }
      }
    });
  } else if (options?.syncHostinger) {
    logEvent("info", "hostinger_sync_skipped", {
      reason: "HOSTINGER_BACKEND_URL is unset or matches a frontend origin; local SQLite catalog left untouched.",
      localProducts: store.getProducts().length
    });
  }
  if (store.isTursoActive) {
    app.use("/api/v1", async (req, res, next) => {
      const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);
      if (store.tursoRole === "backup") {
        if (isMutation) {
          res.on("finish", () => {
            if (res.statusCode >= 200 && res.statusCode < 400) {
              void store.flushToTurso().catch((err) => {
                logEvent("error", "turso_backup_flush_failed", {
                  path: req.path,
                  message: err instanceof Error ? err.message : String(err)
                });
              });
            }
          });
        }
        next();
        return;
      }
      if (req.path !== "/health") {
        try {
          await store.pullFromTursoIfNeeded(isMutation ? 0 : 1500);
        } catch (err) {
          logEvent("error", "turso_pull_failed", {
            path: req.path,
            message: err instanceof Error ? err.message : String(err)
          });
        }
      }
      if (!isMutation) {
        next();
        return;
      }
      const origJson = res.json.bind(res);
      let flushed = false;
      res.json = ((body) => {
        if (flushed) return origJson(body);
        flushed = true;
        void store.flushToTurso().then(() => {
          if (!res.headersSent) origJson(body);
        }).catch((err) => {
          logEvent("error", "turso_flush_failed", {
            path: req.path,
            message: err instanceof Error ? err.message : String(err)
          });
          if (!res.headersSent) {
            res.status(503);
            origJson({
              success: false,
              message: "Database write could not be persisted. Please retry."
            });
          }
        });
        return res;
      });
      const origSend = res.send.bind(res);
      res.send = ((body) => {
        if (flushed) return origSend(body);
        flushed = true;
        void store.flushToTurso().then(() => {
          if (!res.headersSent) origSend(body);
        }).catch((err) => {
          logEvent("error", "turso_flush_failed", {
            path: req.path,
            message: err instanceof Error ? err.message : String(err)
          });
          if (!res.headersSent) {
            res.status(503);
            origJson({
              success: false,
              message: "Database write could not be persisted. Please retry."
            });
          }
        });
        return res;
      });
      next();
    });
  }
  const chatRateLimit = createRateLimiter({ windowMs: 5 * 6e4, max: 30, keyPrefix: "chat" });
  app.use("/api/v1", createApiV1Router(store));
  app.post("/api/v1/gemini-chat", chatRateLimit, handleGeminiChat);
  app.get("/sitemap.xml", (req, res) => {
    const xmlEscape = (str) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
    const forwardedProto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
    const proto = forwardedProto || (req.secure ? "https" : "http");
    const host = req.get("host") || "astrologicalsolutions.in";
    const configuredBase = (process.env.FRONTEND_URL || "").split(",")[0].trim().replace(/\/+$/, "");
    const baseUrl = configuredBase && /^https?:\/\//i.test(configuredBase) ? configuredBase : `${proto}://${host}`;
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const staticRoutes = [
      { path: "/#/home", priority: "1.0", changefreq: "daily" },
      { path: "/#/astrology", priority: "0.9", changefreq: "weekly" },
      { path: "/#/kundali", priority: "0.9", changefreq: "weekly" },
      { path: "/#/numerology", priority: "0.8", changefreq: "weekly" },
      { path: "/#/vastu", priority: "0.8", changefreq: "weekly" },
      { path: "/#/journal", priority: "0.8", changefreq: "weekly" },
      { path: "/#/shop", priority: "0.9", changefreq: "daily" },
      { path: "/#/product-on-demand", priority: "0.7", changefreq: "monthly" },
      { path: "/#/about", priority: "0.6", changefreq: "monthly" },
      { path: "/#/contact", priority: "0.6", changefreq: "monthly" },
      { path: "/#/faq", priority: "0.6", changefreq: "monthly" }
    ];
    const snap = store.getFullSnapshot();
    const liveProducts = store.getPublicProducts();
    const liveArticles = snap.articles.filter((a) => a.status === "Live");
    const urls = [
      ...staticRoutes.map(
        (r) => `  <url><loc>${xmlEscape(baseUrl + r.path)}</loc><lastmod>${today}</lastmod><changefreq>${r.changefreq}</changefreq><priority>${r.priority}</priority></url>`
      ),
      ...liveProducts.map((p) => {
        const slugOrId = encodeURIComponent(p.slug || p.id);
        return `  <url><loc>${xmlEscape(`${baseUrl}/#/product/${slugOrId}`)}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`;
      }),
      ...liveArticles.map((a) => {
        const slug = encodeURIComponent(a.slug);
        return `  <url><loc>${xmlEscape(`${baseUrl}/#/article/${slug}`)}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`;
      })
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=1800");
    res.send(xml);
  });
  let viteServer = null;
  const useVite = options?.attachVite ?? (process.env.NODE_ENV !== "production" && fs.existsSync(path.join(process.cwd(), "index.html")));
  if (useVite) {
    const { createServer: createViteServer } = await import("vite");
    const hmrDisabled = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        // Vite 8: attach WebSocket server via `server.ws.server` on PORT (3000)
        // even when HMR updates are disabled, so /@vite/client connects on the
        // same HTTP/HTTPS origin instead of falling back to unexposed port 24678.
        hmr: !hmrDisabled,
        ws: options?.httpServer ? { server: options.httpServer } : void 0
      },
      appType: "spa"
    });
    viteServer = vite;
    app.use(vite.middlewares);
  } else {
    const enableFrontend = process.env.ENABLE_STATIC_FRONTEND !== "false";
    const distDir = path.join(process.cwd(), "dist");
    const indexHtmlPath = path.join(distDir, "index.html");
    const hasDistSpa = enableFrontend && fs.existsSync(indexHtmlPath);
    if (hasDistSpa) {
      app.use(
        express.static(distDir, {
          etag: true,
          setHeaders: (res, filePath) => {
            const norm = filePath.replace(/\\/g, "/");
            if (norm.includes("/assets/") && !norm.includes("/src/assets/")) {
              res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
            } else if (/\.(?:png|jpe?g|webp|gif|svg|ico|woff2?)$/i.test(norm)) {
              res.setHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");
            } else if (norm.endsWith(".html")) {
              res.setHeader("Cache-Control", "no-cache");
            }
          }
        })
      );
    }
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
        next();
        return;
      }
      if (!hasDistSpa) {
        res.status(200).json({
          success: true,
          service: "AstroLogical Solutions API",
          health: "/api/v1/health"
        });
        return;
      }
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(indexHtmlPath);
    });
  }
  app.use((err, req, res, _next) => {
    const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
    logEvent("error", "unhandled_request_error", {
      method: req.method,
      path: req.path,
      status,
      type: err.type,
      message: err.message
    });
    if (res.headersSent) return;
    res.status(status).json({
      success: false,
      message: status === 413 ? "Request payload too large." : status < 500 ? err.message : "Internal server error."
    });
  });
  return { app, store, vite: viteServer };
}
const entryArg = String(process.argv[1] || "");
const isLsNodeOrPassenger =
  /lsnode|passenger/i.test(entryArg) ||
  Boolean(process.env.LSWS_EDITION || process.env.LITESPEED || process.env.PASSENGER_APP_ENV);
const isMainModule =
  Boolean(entryArg) &&
  (import.meta.url === `file://${path.resolve(entryArg)}` || entryArg.endsWith("server.js"));
if (isMainModule || isLsNodeOrPassenger) {
  const rawPort = process.env.PORT;
  const port = rawPort && /^\d+$/.test(String(rawPort).trim())
    ? Number(String(rawPort).trim())
    : (rawPort && String(rawPort).trim()) || 3e3;
  const httpServer = http.createServer();
  createApp({ syncHostinger: true, httpServer }).then(({ app, store, vite }) => {
    httpServer.on("request", app);
    let shuttingDown = false;
    const shutdown = async (signal) => {
      if (shuttingDown) return;
      shuttingDown = true;
      logEvent("info", "server_shutdown_started", { signal });
      try {
        if (vite) await vite.close();
      } catch {
      }
      httpServer.close(() => {
        void (async () => {
          try {
            if (store.isTursoActive) {
              await store.flushToTurso();
              store.closeTurso();
            }
          } catch {
          }
          try {
            store.db.close();
          } catch {
          }
          process.exit(0);
        })();
      });
      setTimeout(() => process.exit(0), 5e3).unref();
    };
    process.on("SIGINT", () => void shutdown("SIGINT"));
    process.on("SIGTERM", () => void shutdown("SIGTERM"));
    httpServer.on("error", (err) => {
      logEvent("error", "http_server_error", { port, message: err.message });
      try {
        store.db.close();
      } catch {
      }
      process.exit(1);
    });
    const onListen = () => {
      console.log(`Astro Logical full-stack server running on ${typeof port === "string" ? port : `http://0.0.0.0:${port}`}`);
    };
    if (typeof port === "string") {
      httpServer.listen(port, onListen);
    } else {
      httpServer.listen(port, "0.0.0.0", onListen);
    }
  }).catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[AstroLogical Solutions] Server startup failed:", message);
    logEvent("error", "server_startup_failed", { message });
    process.exit(1);
  });
}
export {
  createApp
};
