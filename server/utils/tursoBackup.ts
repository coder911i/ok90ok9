import { createClient, type Client } from '@libsql/client';
import type { StoreDatabase } from '../db.ts';

export function isTursoConfigured(): boolean {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const token = process.env.TURSO_AUTH_TOKEN?.trim();
  return Boolean(url && token && !/placeholder|replace_with|^<set-/i.test(url || '') && !/placeholder|replace_with|^<set-/i.test(token || ''));
}

export function tursoClient(): Client | null {
  if (!isTursoConfigured()) return null;
  return createClient({
    url: process.env.TURSO_DATABASE_URL!.trim(),
    authToken: process.env.TURSO_AUTH_TOKEN!.trim(),
  });
}

export interface TursoExportResult {
  ok: boolean;
  exportedTables: string[];
  error?: string;
}

export async function exportSqliteToTurso(store: StoreDatabase): Promise<TursoExportResult> {
  const client = tursoClient();
  if (!client) {
    return { ok: false, exportedTables: [], error: 'Turso is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.' };
  }
  const exported: string[] = [];
  try {
    const snapshot = store.getFullSnapshot();
    await client.execute({ sql: 'CREATE TABLE IF NOT EXISTS als_snapshot (id TEXT PRIMARY KEY, payload_json TEXT NOT NULL, updated_at TEXT NOT NULL)', args: [] });
    await client.execute({ sql: 'DELETE FROM als_snapshot', args: [] });
    await client.execute({ sql: 'INSERT INTO als_snapshot (id, payload_json, updated_at) VALUES (?, ?, ?)', args: ['full', JSON.stringify(snapshot), new Date().toISOString()] });
    exported.push('als_snapshot');
    client.close();
    return { ok: true, exportedTables: exported };
  } catch (err) {
    try { client.close(); } catch {}
    return { ok: false, exportedTables: exported, error: err instanceof Error ? err.message : 'Turso export failed' };
  }
}

export interface TursoImportResult {
  ok: boolean;
  imported: boolean;
  tableCount: number;
  error?: string;
}

export async function importTursoToSqliteIfEmpty(store: StoreDatabase): Promise<TursoImportResult> {
  const client = tursoClient();
  if (!client) {
    return { ok: false, imported: false, tableCount: 0, error: 'Turso is not configured.' };
  }
  try {
    const countRes = await client.execute({ sql: 'SELECT COUNT(*) AS cnt FROM als_snapshot', args: [] });
    const count = Number(((countRes.rows as unknown as Array<{ cnt?: number }>)[0]?.cnt) || 0);
    if (count === 0) {
      client.close();
      return { ok: true, imported: false, tableCount: 0, error: 'No snapshot found in Turso.' };
    }
    const snapRes = await client.execute({ sql: 'SELECT payload_json FROM als_snapshot WHERE id = ?', args: ['full'] });
    const payload = String(((snapRes.rows as unknown as Array<{ payload_json?: string }>)[0]?.payload_json) || '');
    client.close();
    if (!payload) {
      return { ok: true, imported: false, tableCount: 0, error: 'Turso snapshot payload empty.' };
    }
    const snapshot = JSON.parse(payload) as ReturnType<StoreDatabase['getFullSnapshot']>;
    let tableCount = 0;
    store.db.exec('BEGIN IMMEDIATE');
    try {
      if (Array.isArray(snapshot.products)) {
        for (const p of snapshot.products) store.upsertProduct(p);
        tableCount += snapshot.products.length;
      }
      if (snapshot.categories) { store.setKv('categories', snapshot.categories); tableCount++; }
      if (snapshot.hero) { store.setKv('hero', snapshot.hero); tableCount++; }
      if (snapshot.banners) { store.setKv('banners', snapshot.banners); tableCount++; }
      if (snapshot.announcements) { store.setKv('announcements', snapshot.announcements); tableCount++; }
      if (snapshot.settings) { store.setKv('studio_settings', snapshot.settings); tableCount++; }
      if (snapshot.coupons) {
        for (const c of snapshot.coupons) store.upsertCoupon(c);
        tableCount += snapshot.coupons.length;
      }
      store.db.exec('COMMIT');
      store.addAuditLog(`Restored ${tableCount} records from Turso backup`, 'Turso Restore');
      return { ok: true, imported: true, tableCount };
    } catch (err) {
      store.db.exec('ROLLBACK');
      throw err;
    }
  } catch (err) {
    try { client.close(); } catch {}
    return { ok: false, imported: false, tableCount: 0, error: err instanceof Error ? err.message : 'Turso import failed' };
  }
}
