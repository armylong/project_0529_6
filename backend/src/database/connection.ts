import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/trial_recovery.db');

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    const dbDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initializeTables(db);
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

function initializeTables(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS trial_orgs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_slug TEXT UNIQUE NOT NULL,
      legal_name TEXT NOT NULL,
      trial_plan_code TEXT NOT NULL,
      contract_potential TEXT NOT NULL CHECK(contract_potential IN ('high', 'medium', 'low')),
      csm_name TEXT NOT NULL,
      trial_start_date TEXT NOT NULL,
      trial_end_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'expired', 'recovered', 'extended')),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS feature_quotas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_slug TEXT NOT NULL,
      feature_key TEXT NOT NULL,
      quota_cap INTEGER NOT NULL,
      usage_now INTEGER NOT NULL DEFAULT 0,
      unit_name TEXT NOT NULL,
      billing_impact REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'frozen', 'recovered')),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(org_slug, feature_key),
      FOREIGN KEY (org_slug) REFERENCES trial_orgs(org_slug)
    );

    CREATE TABLE IF NOT EXISTS recovery_batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      batch_no TEXT UNIQUE NOT NULL,
      planned_date TEXT NOT NULL,
      included_org_slugs TEXT NOT NULL,
      batch_state TEXT NOT NULL DEFAULT 'draft' CHECK(batch_state IN ('draft', 'pending', 'processing', 'completed', 'cancelled')),
      operator_memo TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hold_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_slug TEXT NOT NULL,
      feature_key TEXT NOT NULL,
      hold_until TEXT NOT NULL,
      hold_reason TEXT NOT NULL,
      requested_by TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      reviewed_by TEXT,
      reviewed_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (org_slug) REFERENCES trial_orgs(org_slug)
    );

    CREATE TABLE IF NOT EXISTS recovery_audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      batch_no TEXT NOT NULL,
      org_slug TEXT NOT NULL,
      feature_key TEXT NOT NULL,
      before_quota INTEGER NOT NULL,
      after_quota INTEGER NOT NULL,
      action_type TEXT NOT NULL CHECK(action_type IN ('freeze', 'recover', 'extend')),
      action_at TEXT NOT NULL,
      operator TEXT NOT NULL,
      memo TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (batch_no) REFERENCES recovery_batches(batch_no),
      FOREIGN KEY (org_slug) REFERENCES trial_orgs(org_slug)
    );

    CREATE INDEX IF NOT EXISTS idx_trial_orgs_status ON trial_orgs(status);
    CREATE INDEX IF NOT EXISTS idx_trial_orgs_end_date ON trial_orgs(trial_end_date);
    CREATE INDEX IF NOT EXISTS idx_feature_quotas_org ON feature_quotas(org_slug);
    CREATE INDEX IF NOT EXISTS idx_feature_quotas_status ON feature_quotas(status);
    CREATE INDEX IF NOT EXISTS idx_recovery_batches_state ON recovery_batches(batch_state);
    CREATE INDEX IF NOT EXISTS idx_recovery_batches_date ON recovery_batches(planned_date);
    CREATE INDEX IF NOT EXISTS idx_hold_requests_status ON hold_requests(status);
    CREATE INDEX IF NOT EXISTS idx_hold_requests_org ON hold_requests(org_slug);
    CREATE INDEX IF NOT EXISTS idx_recovery_audits_batch ON recovery_audits(batch_no);
    CREATE INDEX IF NOT EXISTS idx_recovery_audits_org ON recovery_audits(org_slug);
    CREATE INDEX IF NOT EXISTS idx_recovery_audits_time ON recovery_audits(action_at);
  `);
}

export function resetDatabase(): void {
  const database = getDatabase();
  database.exec(`
    DROP TABLE IF EXISTS recovery_audits;
    DROP TABLE IF EXISTS hold_requests;
    DROP TABLE IF EXISTS recovery_batches;
    DROP TABLE IF EXISTS feature_quotas;
    DROP TABLE IF EXISTS trial_orgs;
  `);
  initializeTables(database);
}
