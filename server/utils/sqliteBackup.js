import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export function resolveBackupDir() {
  const configured = process.env.SQLITE_BACKUP_DIR?.trim();
  const base = configured || path.join(process.cwd(), "data", "backups");
  fs.mkdirSync(base, { recursive: true });
  return base;
}

export function createBackup(db, backupDir) {
  const dir = backupDir || resolveBackupDir();
  fs.mkdirSync(dir, { recursive: true });
  const fileName = `als-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.db`;
  const backupPath = path.join(dir, fileName);
  db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  db.prepare("VACUUM INTO ?").run(backupPath);
  const sizeBytes = fs.statSync(backupPath).size;
  return { fileName, backupPath, sizeBytes, createdAt: new Date().toISOString() };
}

export function validateBackup(backupPath) {
  try {
    const db = new DatabaseSync(backupPath);
    db.exec("PRAGMA query_only = ON");
    const integrity = db.prepare("PRAGMA integrity_check").get();
    const tables = db
      .prepare("SELECT COUNT(*) AS cnt FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .get();
    let productsCount = 0;
    try {
      const pc = db.prepare("SELECT COUNT(*) AS cnt FROM products").get();
      productsCount = Number(pc?.cnt || 0);
    } catch {}
    db.close();
    const ok = integrity?.integrity_check === "ok";
    return { valid: ok, tableCount: Number(tables?.cnt || 0), productsCount, integrityOk: ok };
  } catch (err) {
    return { valid: false, tableCount: 0, productsCount: 0, integrityOk: false, error: err?.message || "Invalid backup file" };
  }
}

export function listBackups(backupDir) {
  const dir = backupDir || resolveBackupDir();
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".db"))
    .map((f) => {
      const full = path.join(dir, f);
      const st = fs.statSync(full);
      return { fileName: f, backupPath: full, sizeBytes: st.size, createdAt: st.birthtime.toISOString() };
    })
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}
