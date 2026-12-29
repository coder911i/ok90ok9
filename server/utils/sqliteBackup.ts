import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function resolveBackupDir(): string {
  const configured = process.env.SQLITE_BACKUP_DIR?.trim();
  const base = configured || path.join(process.cwd(), 'data', 'backups');
  fs.mkdirSync(base, { recursive: true });
  return base;
}

export interface BackupArtifact {
  fileName: string;
  backupPath: string;
  sizeBytes: number;
  createdAt: string;
}

export function createBackup(db: DatabaseSync, backupDir?: string): BackupArtifact {
  const dir = backupDir ?? resolveBackupDir();
  const fileName = `als-backup-${new Date().toISOString().replace(/[:.-]/g, '')}.db`;
  const backupPath = path.join(dir, fileName);
  db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  db.prepare('VACUUM INTO ?').run(backupPath);
  const sizeBytes = fs.statSync(backupPath).size;
  return { fileName, backupPath, sizeBytes, createdAt: new Date().toISOString() };
}

export interface BackupValidation {
  valid: boolean;
  tableCount: number;
  productsCount: number;
  integrityOk: boolean;
  error?: string;
}

export function validateBackup(backupPath: string): BackupValidation {
  try {
    const db = new DatabaseSync(backupPath);
    db.exec('PRAGMA query_only = ON');
    const integrity = db.prepare('PRAGMA integrity_check').get() as { integrity_check?: string };
    const tables = db
      .prepare("SELECT COUNT(*) AS cnt FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .get() as { cnt?: number };
    let productsCount = 0;
    try {
      const pc = db.prepare('SELECT COUNT(*) AS cnt FROM products').get() as { cnt?: number };
      productsCount = Number(pc?.cnt || 0);
    } catch {}
    db.close();
    return {
      valid: integrity?.integrity_check === 'ok',
      tableCount: Number(tables?.cnt || 0),
      productsCount,
      integrityOk: integrity?.integrity_check === 'ok',
    };
  } catch (err) {
    return {
      valid: false,
      tableCount: 0,
      productsCount: 0,
      integrityOk: false,
      error: err instanceof Error ? err.message : 'Invalid backup file',
    };
  }
}

export interface ListedBackup {
  fileName: string;
  backupPath: string;
  sizeBytes: number;
  createdAt?: string;
}

export function listBackups(backupDir?: string): ListedBackup[] {
  const dir = backupDir ?? resolveBackupDir();
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.db'))
    .map((f) => {
      const full = path.join(dir, f);
      const st = fs.statSync(full);
      return { fileName: f, backupPath: full, sizeBytes: st.size, createdAt: st.birthtime.toISOString() };
    })
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export function restoreBackup(backupPath: string, targetDbPath?: string): { restored: boolean; targetDbPath: string; sizeBytes: number } {
  if (!fs.existsSync(backupPath)) {
    throw new Error('Backup file not found.');
  }
  const validation = validateBackup(backupPath);
  if (!validation.valid) {
    throw new Error(validation.error || 'Backup file failed integrity validation.');
  }
  const target = targetDbPath ?? path.join(process.cwd(), 'data', 'store.db');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(backupPath, target);
  // SQLite WAL mode: remove sidecar files so uncheckpointed live changes don't replay over the restored copy.
  for (const sidecar of [`${target}-wal`, `${target}-shm`]) {
    try { fs.unlinkSync(sidecar); } catch {}
  }
  return { restored: true, targetDbPath: target, sizeBytes: fs.statSync(target).size };
}
