# HOSTINGER_TURSO_COMPARISON.md — Target Architecture Gap Analysis

## Current vs Intended Architecture

| Dimension | Current Implemented Behavior (`server.js` + `tursoSync.js`) | Target Architecture (Phase 3 Requirement) |
|---|---|---|
| Primary Source of Truth | **Turso** (whenever `TURSO_DATABASE_URL` is set) | **Hostinger-hosted DB** (`data/store.db` on persistent VPS disk) |
| Local SQLite Role | Ephemeral cache wiped by `hydrateLocal()` (`DELETE FROM <table>`) whenever `remoteVersion > lastSyncedVersion` | **Primary production database** |
| Write Path | Buffers statements and flushes synchronously to Turso **before sending HTTP response** (returns 503 if Turso fails) | Writes commit immediately to Hostinger SQLite; async scheduled backup pushes snapshots to Turso |
| Risk | If a stale Turso instance has a higher `_turso_sync_meta.version`, it can overwrite local Hostinger records | One-way timestamped backup prevents Turso from ever overwriting newer primary records |
| Engine Compatibility | Both `node:sqlite` and Turso (`libsql`) are **SQLite-compatible**! | Same SQL dialect — clean snapshot/replication possible |
| Hostinger MySQL | **Not compatible** with current `node:sqlite` code | Requires full ORM/driver rewrite if MySQL is mandatory |

## Recommended Safe Transition Plan (Do Not Execute Blindly Without Live Diff!)
1. **Reconcile live datasets first:** Export JSON/SQLite snapshots from BOTH Hostinger (`data/store.db` and any legacy MySQL DB) and Turso before switching roles.
2. **Choose primary engine explicitly:**
   - **Recommended fastest path for tomorrow's launch:** Hostinger **VPS (Node.js 22.x)** running `node:sqlite` on a persistent volume (`/var/data/store.db`) + automated one-way backup script pushing `.db` / SQL snapshots to **Turso** (backup/DR only) and nightly off-server archive.
   - **Shared hosting warning:** Standard Hostinger shared hosting does **not** guarantee persistent Node.js processes or persistent SQLite WAL files. Verify VPS / Node.js 22 persistent process support before launch.
3. **One-way Turso backup requirements before enabling:**
   - Never call `hydrateLocal()` automatically in production primary mode.
   - Include all 25 tables (now including `kundali_leads`).
   - Add monotonic backup watermark, retry with exponential backoff, failure alerts, and a tested point-in-time restore script.
