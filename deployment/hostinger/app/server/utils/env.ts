import fs from 'node:fs';
import path from 'node:path';

/**
 * Distinguishes real configured env values from empty strings and template placeholders
 * such as `<set-payu-merchant-key>`, `rzp_test_placeholderKeyId`, `MY_GEMINI_API_KEY`, etc.
 */
export function isRealEnvValue(value?: string | null): boolean {
  const clean = String(value ?? '').trim();
  if (!clean) return false;
  if (/^<set-[^>]+>$/i.test(clean)) return false;
  if (/^MY_[A-Z0-9_]+$/.test(clean)) return false;
  if (/placeholder/i.test(clean)) return false;
  if (/^replace_with_/i.test(clean)) return false;
  return true;
}

/**
 * Resolves UPLOADS_DIR safely: uses configured path when writable (e.g. Hostinger server),
 * or falls back cleanly to local ./uploads/studio in sandboxed/preview containers.
 */
export function resolveUploadsDir(): string {
  const configured = process.env.UPLOADS_DIR?.trim();
  if (configured && isRealEnvValue(configured)) {
    try {
      fs.mkdirSync(configured, { recursive: true });
      fs.accessSync(configured, fs.constants.W_OK);
      return configured;
    } catch {
      // Fallback to workspace uploads directory when host path is not writable here
    }
  }
  const baseDir = process.env.VERCEL ? path.join('/tmp', 'als-uploads') : path.join(process.cwd(), 'uploads', 'studio');
  fs.mkdirSync(baseDir, { recursive: true });
  return baseDir;
}

/**
 * Parses JWT_EXPIRES_IN (e.g. "7d", "24h", "3600") into seconds, defaulting to 7 days.
 */
export function parseJwtTtlSeconds(raw?: string | null): number {
  const clean = String(raw ?? '').trim().toLowerCase();
  if (!clean) return 7 * 86400;
  const match = /^(\d+)\s*([smhd]?)$/.exec(clean);
  if (!match) return 7 * 86400;
  const num = Number(match[1]);
  if (!Number.isFinite(num) || num <= 0) return 7 * 86400;
  switch (match[2]) {
    case 'd':
      return num * 86400;
    case 'h':
      return num * 3600;
    case 'm':
      return num * 60;
    default:
      return num;
  }
}
