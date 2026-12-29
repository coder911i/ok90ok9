import fs from "node:fs";
import path from "node:path";
function isRealEnvValue(value) {
  const clean = String(value ?? "").trim();
  if (!clean) return false;
  if (/^<set-[^>]+>$/i.test(clean)) return false;
  if (/^MY_[A-Z0-9_]+$/.test(clean)) return false;
  if (/placeholder/i.test(clean)) return false;
  if (/^replace_with_/i.test(clean)) return false;
  return true;
}
function resolveUploadsDir() {
  const configured = process.env.UPLOADS_DIR?.trim();
  if (configured && isRealEnvValue(configured)) {
    try {
      fs.mkdirSync(configured, { recursive: true });
      fs.accessSync(configured, fs.constants.W_OK);
      return configured;
    } catch {
    }
  }
  const baseDir = process.env.VERCEL ? path.join("/tmp", "als-uploads") : path.join(process.cwd(), "uploads", "studio");
  fs.mkdirSync(baseDir, { recursive: true });
  return baseDir;
}
function parseJwtTtlSeconds(raw) {
  const clean = String(raw ?? "").trim().toLowerCase();
  if (!clean) return 7 * 86400;
  const match = /^(\d+)\s*([smhd]?)$/.exec(clean);
  if (!match) return 7 * 86400;
  const num = Number(match[1]);
  if (!Number.isFinite(num) || num <= 0) return 7 * 86400;
  switch (match[2]) {
    case "d":
      return num * 86400;
    case "h":
      return num * 3600;
    case "m":
      return num * 60;
    default:
      return num;
  }
}
export {
  isRealEnvValue,
  parseJwtTtlSeconds,
  resolveUploadsDir
};
