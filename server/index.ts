try { process.loadEnvFile?.(); } catch {}
import express from 'express';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import { z } from 'zod';
import path from 'node:path';
import fs from 'node:fs';
import dns from 'node:dns';
try { dns.setDefaultResultOrder('ipv4first'); } catch { /* not available on Workers */ }
import { saveStoredFile, readStoredFile, storedFileExists, deleteStoredFile, serveStoredFiles, isWorkerRuntime } from './fileStore';
import { aiRouter } from './routes/ai';
import { fetchCapped } from './utils/fetch';
import { translateText, magicGenerate, magicImprove, magicTransform, detectLang } from './editorTools';
import { loginLimiter, appealsLimiter, cooperationLimiter, questionnaireLimiter, editorLimiter, dutyLimiter, subscribeLimiter } from './middleware/rateLimit';
import { requirePerm, hasPerm, permissionsFor, permForContentStatus, roleOf } from './middleware/rbac';
import { searchRouter } from './routes/search';
import { systemRouter } from './routes/system';
import { heroesRouter } from './routes/heroes';
import { createImportRouter } from './routes/importDump';
import { cache } from './utils/cache';
import { containsClause, containsValues } from './utils/sqlContains';
import { sanitizeRich, sanitizeRichOrNull } from './utils/sanitizeHtml';
import { getJwtSecret } from './config/secret';
import { RAW_REGIONAL_CLUSTERS, SAMPLE_DOCUMENTS } from '../src/data/sudTjData';
import { SHARED_LEGISLATION } from '../src/sites/shared';
import { COURT_SITES } from '../src/sites/registry';
import { mapNewsToSlideData } from '../src/lib/slider3dNews';
import { DEFAULT_SLIDER_3D_CONFIG } from '../src/types/slider3d';

// M2: columns holding rich HTML rendered via dangerouslySetInnerHTML.
const RICH_CONTENT_COLS = new Set(['content', 'content_ru', 'content_tj', 'content_en']);

const secret = getJwtSecret();
const root = process.cwd(); const dataDir = path.join(root, 'data'); try { fs.mkdirSync(dataDir, { recursive: true }); } catch { /* virtual FS on Workers */ }
// Strip imported legislation HTML down to readable plain text for the e-library.
function cleanImportedText(html: string): string {
  let t = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');
  const m = t.match(/<div[^>]*(?:id="content"|class="[^"]*\bdocument\b[^"]*")[^>]*>([\s\S]*)/i);
  if (m) t = m[1];
  t = t
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|tr|table)>/gi, '\n\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&laquo;/gi, '«')
    .replace(/&raquo;/gi, '»')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&#0*39;/g, "'")
    .replace(/&amp;/gi, '&');
  t = t.replace(/[ \t\u00a0\f\v]+/g, ' ').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return t;
}
export const db = new Database(path.join(dataDir, 'sudtj.sqlite')); db.pragma('journal_mode = WAL');
db.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'editor' CHECK(role IN ('super_admin', 'admin', 'editor', 'reviewer')), disabled INTEGER NOT NULL DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY, type TEXT NOT NULL, slug TEXT NOT NULL, title_ru TEXT NOT NULL, title_tj TEXT, title_en TEXT, body_ru TEXT, body_tj TEXT, body_en TEXT, excerpt_ru TEXT, excerpt_tj TEXT, excerpt_en TEXT, cover_image_id INTEGER, status TEXT NOT NULL DEFAULT 'draft', published_at TEXT, author_id INTEGER, deleted_at TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(type,slug));
CREATE TABLE IF NOT EXISTS content_versions (id INTEGER PRIMARY KEY, content_id INTEGER NOT NULL, version_number INTEGER NOT NULL, snapshot_data TEXT NOT NULL, created_by INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP, commit_message TEXT);
CREATE TABLE IF NOT EXISTS appeals (id INTEGER PRIMARY KEY, full_name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, subject TEXT, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', assigned_to INTEGER, internal_note TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY, user_id INTEGER, action TEXT NOT NULL, object_type TEXT NOT NULL, object_id INTEGER, object_title TEXT, ip_address TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS courts (id INTEGER PRIMARY KEY, name_ru TEXT NOT NULL, name_tj TEXT, name_en TEXT, short_name_ru TEXT, short_name_tj TEXT, short_name_en TEXT, region TEXT, type TEXT, address_ru TEXT, address_tj TEXT, address_en TEXT, phone TEXT, email TEXT, website TEXT, lat REAL, lng REAL, status TEXT DEFAULT 'normal', active INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS region_clusters (id TEXT PRIMARY KEY, name_ru TEXT NOT NULL, name_tj TEXT NOT NULL, name_en TEXT, short_name_ru TEXT NOT NULL, short_name_tj TEXT NOT NULL, short_name_en TEXT, color_hex TEXT, color_glow TEXT, accent_class TEXT, border_class TEXT, text_class TEXT, bg_glow_class TEXT);
CREATE TABLE IF NOT EXISTS hearings (id INTEGER PRIMARY KEY, court_ru TEXT, court_tj TEXT, court_en TEXT, judge_ru TEXT, judge_tj TEXT, judge_en TEXT, hearing_date TEXT, hearing_time TEXT, category_ru TEXT, category_tj TEXT, category_en TEXT, parties_ru TEXT, parties_tj TEXT, parties_en TEXT, room TEXT);
CREATE TABLE IF NOT EXISTS sample_docs (id INTEGER PRIMARY KEY, title_ru TEXT, title_tj TEXT, title_en TEXT, category_ru TEXT, category_tj TEXT, category_en TEXT, format TEXT, file_size TEXT, file_id INTEGER);
CREATE TABLE IF NOT EXISTS media (id INTEGER PRIMARY KEY, filename TEXT NOT NULL, original_name TEXT NOT NULL, mime_type TEXT NOT NULL, size INTEGER NOT NULL, alt_text TEXT, uploaded_by INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS judicial_acts (id INTEGER PRIMARY KEY, title_ru TEXT NOT NULL, title_tj TEXT, title_en TEXT, doc_number TEXT, doc_type TEXT, category TEXT, file_id INTEGER, status TEXT DEFAULT 'draft', published_at TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS leadership (id INTEGER PRIMARY KEY, name_tj TEXT, name_ru TEXT, name_en TEXT, title_tj TEXT, title_ru TEXT, title_en TEXT, bio_tj TEXT, bio_ru TEXT, bio_en TEXT, image_url TEXT, sort_order INTEGER, status TEXT DEFAULT 'active');
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS menus (id INTEGER PRIMARY KEY, name TEXT NOT NULL, location TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS menu_items (id INTEGER PRIMARY KEY, menu_id INTEGER, parent_id INTEGER, title_ru TEXT NOT NULL, title_tj TEXT, title_en TEXT, url TEXT, order_index INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS homepage_sections (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, data TEXT NOT NULL, active INTEGER DEFAULT 1, order_index INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS duty_categories (id INTEGER PRIMARY KEY, name_ru TEXT NOT NULL, name_tj TEXT, name_en TEXT, requires_amount INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS duty_rules (id INTEGER PRIMARY KEY, category_id INTEGER, calc_mode TEXT NOT NULL, base_rate REAL, min_amount REAL, max_amount REAL, effective_from TEXT, effective_to TEXT, legal_basis TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS duty_exemptions (id INTEGER PRIMARY KEY, title_ru TEXT NOT NULL, title_tj TEXT, title_en TEXT, legal_basis TEXT, description TEXT, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS duty_history (id INTEGER PRIMARY KEY, category_id INTEGER, amount_input REAL, result_amount REAL, result_currency TEXT, user_id INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_content_type_status ON content(type, status, deleted_at, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_judicial_acts_status ON judicial_acts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_courts_active ON courts(active);
CREATE INDEX IF NOT EXISTS idx_leadership_status ON leadership(status, sort_order);
`);

import { setupAiSchema } from './db/ai_schema';
setupAiSchema(db);

// Seed the bundled document examples once so the public Document Center has
// content on a fresh database. Administrators own the list afterwards through
// /api/admin/sample-docs; deleting every row must not bring the seed back.
try {
  const seeded = db.prepare("SELECT value FROM settings WHERE key='sample_docs_seeded'").get() as any;
  if (!seeded) {
    const count = Number((db.prepare('SELECT count(*) as c FROM sample_docs').get() as any)?.c || 0);
    if (count === 0) {
      const insertDoc = db.prepare('INSERT OR IGNORE INTO sample_docs (id, title_ru, title_tj, title_en, category_ru, category_tj, category_en, format, file_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
      for (const d of SAMPLE_DOCUMENTS) {
        const numericId = parseInt(String(d.id).replace(/\D/g, ''), 10);
        if (!Number.isFinite(numericId) || numericId <= 0) continue;
        insertDoc.run(numericId, d.titleRu, d.titleTj, d.titleEn || null, d.categoryRu, d.categoryTj, d.categoryEn || null, d.format, d.size);
      }
    }
    db.prepare("INSERT OR REPLACE INTO settings(key, value) VALUES('sample_docs_seeded', '1')").run();
  }
} catch (e) {
  console.warn('[sample_docs] seed skipped:', (e as Error).message);
}

// Lightweight migrations for portal sections (idempotent)
try {
  const cols = db.prepare("PRAGMA table_info(content)").all() as any[];
  if (!cols.some((c) => c.name === 'region')) db.exec("ALTER TABLE content ADD COLUMN region TEXT");
  if (!cols.some((c) => c.name === 'expires_at')) db.exec("ALTER TABLE content ADD COLUMN expires_at TEXT");
  // Per-court scope (site id, e.g. 'sino'): a court site shows only its own
  // publications. NULL = portal-wide (Supreme Court) content.
  if (!cols.some((c) => c.name === 'court')) db.exec("ALTER TABLE content ADD COLUMN court TEXT");
  db.exec("UPDATE content SET court='sino' WHERE court IS NULL AND region='sino'");
  db.exec("UPDATE content SET court='dushanbe' WHERE court IS NULL AND region='dushanbe_rrp'");
  db.exec("CREATE INDEX IF NOT EXISTS idx_content_court ON content(court)");
} catch { /* already migrated */ }
db.exec(`CREATE TABLE IF NOT EXISTS questionnaire_responses (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, topic TEXT, rating INTEGER, message TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
// Organisations offering the court equipment, digitalisation, training or
// expertise. Kept separate from citizen appeals: an offer is not a legal
// request and is reviewed by the court administration, not by the reception.
db.exec(`CREATE TABLE IF NOT EXISTS cooperation_offers (id INTEGER PRIMARY KEY, organization TEXT NOT NULL, org_type TEXT NOT NULL, country TEXT, website TEXT, contact_name TEXT NOT NULL, position TEXT, email TEXT NOT NULL, phone TEXT, spheres TEXT NOT NULL, formats TEXT, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', internal_note TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
// P1 (audit §13): consenting newsletter addresses. Kept separate from appeals
// so notification mail can never be mixed with legally significant requests.
db.exec(`CREATE TABLE IF NOT EXISTS subscribers (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL COLLATE NOCASE, language TEXT, status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','unsubscribed')), created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
try {
  const ucols = db.prepare("PRAGMA table_info(users)").all() as any[];
  if (!ucols.some((c) => c.name === 'site_id')) db.exec("ALTER TABLE users ADD COLUMN site_id TEXT");
  const ccols = db.prepare("PRAGMA table_info(content)").all() as any[];
  if (!ccols.some((c) => c.name === 'ai_meta')) db.exec("ALTER TABLE content ADD COLUMN ai_meta TEXT");
  // CMS-01 editorial workflow columns (additive, idempotent)
  for (const col of ['review_notes TEXT', 'reviewed_by INTEGER', 'reviewed_at TEXT', 'published_by INTEGER']) {
    const name = col.split(' ')[0];
    if (!db.prepare("PRAGMA table_info(content)").all().some((c: any) => c.name === name)) db.exec(`ALTER TABLE content ADD COLUMN ${col}`);
  }
  // L5: audit_log forensic columns (failed-login IP/email)
  const acols = db.prepare("PRAGMA table_info(audit_log)").all() as any[];
  if (!acols.some((c) => c.name === 'object_title')) db.exec("ALTER TABLE audit_log ADD COLUMN object_title TEXT");
  if (!acols.some((c) => c.name === 'ip_address')) db.exec("ALTER TABLE audit_log ADD COLUMN ip_address TEXT");
  // v2.33.0 — official content provenance, SEO and gallery fields.
  // Every imported publication keeps the URL it was taken from, the date the
  // source published it, the keywords and the per-language SEO text, so an
  // editor can always trace a page back to its origin.
  for (const col of [
    'source_url TEXT',        // absolute URL of the original publication
    'source_name TEXT',       // attribution label, e.g. "Суди Олии Ҷумҳурии Тоҷикистон"
    'original_date TEXT',     // publication date as printed by the source (YYYY-MM-DD)
    'keywords TEXT',          // comma separated SEO keywords
    'seo_title TEXT',         // per-language SEO title override
    'seo_description TEXT',   // per-language SEO description override
    'gallery TEXT',           // JSON array of media ids / urls
  ]) {
    const name = col.split(' ')[0];
    if (!db.prepare("PRAGMA table_info(content)").all().some((c: any) => c.name === name)) db.exec(`ALTER TABLE content ADD COLUMN ${col}`);
  }
} catch { /* already migrated */ }

// SEC: account lockout tracking (task 1)
db.exec(`CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  ip_address TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_login_attempts_email_time ON login_attempts(email, created_at)`);

// SEC: token revocation (task 2) — idempotent
try {
  const ucols = db.prepare("PRAGMA table_info(users)").all() as any[];
  if (!ucols.some((c) => c.name === 'token_version')) db.exec("ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0");
} catch { /* already migrated */ }
// One row per person, three languages side by side, plus the provenance
// fields the archive is required to carry: timeline, sources, confidence
// and an editorial note for anything that still needs a source check.
db.exec(`
  CREATE TABLE IF NOT EXISTS heroes (
    id            INTEGER PRIMARY KEY,
    slug          TEXT UNIQUE NOT NULL,
    name_ru       TEXT NOT NULL,
    name_tj       TEXT,
    name_en       TEXT,
    profession_ru TEXT,
    profession_tj TEXT,
    profession_en TEXT,
    category      TEXT NOT NULL DEFAULT 'other',
    is_official_hero INTEGER NOT NULL DEFAULT 0,
    hero_decree_ru TEXT,
    hero_decree_tj TEXT,
    hero_decree_en TEXT,
    birth_date    TEXT,
    death_date    TEXT,
    birth_place_ru TEXT,
    birth_place_tj TEXT,
    birth_place_en TEXT,
    portrait_url  TEXT,
    portrait_note_ru TEXT,
    portrait_note_tj TEXT,
    portrait_note_en TEXT,
    gallery       TEXT,
    bio_ru        TEXT,
    bio_tj        TEXT,
    bio_en        TEXT,
    education_ru  TEXT,
    education_tj  TEXT,
    education_en  TEXT,
    career_ru     TEXT,
    career_tj     TEXT,
    career_en     TEXT,
    achievements_ru TEXT,
    achievements_tj TEXT,
    achievements_en TEXT,
    contribution_ru TEXT,
    contribution_tj TEXT,
    contribution_en TEXT,
    awards_ru     TEXT,
    awards_tj     TEXT,
    awards_en     TEXT,
    timeline      TEXT,
    sources       TEXT,
    seo_title     TEXT,
    seo_description TEXT,
    confidence    TEXT NOT NULL DEFAULT 'needs-editorial-review',
    editorial_note TEXT,
    status        TEXT NOT NULL DEFAULT 'published',
    published_at  TEXT,
    sort_order    INTEGER NOT NULL DEFAULT 0,
    created_at    TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at    TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_heroes_status ON heroes(status, sort_order);
  CREATE INDEX IF NOT EXISTS idx_heroes_category ON heroes(category);
`);
// Portrait captions: a portrait can be a photograph, a bust or a depiction on
// a banknote, and the page must say which it is instead of implying a photo.
try {
  const hcols = db.prepare('PRAGMA table_info(heroes)').all() as any[];
  for (const col of ['portrait_note_ru TEXT', 'portrait_note_tj TEXT', 'portrait_note_en TEXT', 'gallery TEXT']) {
    const name = col.split(' ')[0];
    if (!hcols.some((c) => c.name === name)) db.exec(`ALTER TABLE heroes ADD COLUMN ${col}`);
  }
} catch { /* already migrated */ }

// Court-site scopes: which region/court names belong to each court site id.
// Derived from the folder registry (src/sites/<id>/config.ts) so every court
// site — not just sino/dushanbe — scopes its admins and content to itself.
// Users with site_id set (and not super_admin) are restricted to their site.
const COURT_SCOPES: Record<string, { region: string; courtName: string; court: string }> = Object.fromEntries(
  Object.values(COURT_SITES).map((cfg) => [cfg.id, { region: cfg.region, courtName: cfg.courtNameRu, court: cfg.id }])
);
type Scope = { site: string; region: string; courtName: string; court: string };
try {
  const lcols = db.prepare("PRAGMA table_info(leadership)").all() as any[];
  if (!lcols.some((c) => c.name === 'court_id')) db.exec("ALTER TABLE leadership ADD COLUMN court_id TEXT");
  const acols = db.prepare("PRAGMA table_info(judicial_acts)").all() as any[];
  for (const col of ['collegium TEXT', 'case_number TEXT', 'act_date TEXT', 'file_path TEXT']) {
    const name = col.split(' ')[0];
    if (!acols.some((c) => c.name === name)) db.exec(`ALTER TABLE judicial_acts ADD COLUMN ${col}`);
  }
  db.exec(`CREATE TABLE IF NOT EXISTS shelf_books(id INTEGER PRIMARY KEY, title_ru TEXT NOT NULL, title_tj TEXT, title_en TEXT, url TEXT, badge TEXT DEFAULT 'PDF', cover_theme INTEGER DEFAULT 0, sort_order INTEGER DEFAULT 0, is_visible INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT)`);
  const scols = db.prepare("PRAGMA table_info(shelf_books)").all() as any[];
  for (const col of ['title_tj TEXT', 'title_en TEXT', 'url TEXT', 'url_ru TEXT', 'url_tj TEXT', 'url_en TEXT', 'badge TEXT', 'cover_theme INTEGER DEFAULT 0', 'sort_order INTEGER DEFAULT 0', 'is_visible INTEGER DEFAULT 1', 'updated_at TEXT', 'kind TEXT', 'content TEXT', 'content_ru TEXT', 'content_tj TEXT', 'content_en TEXT', 'doc_lang TEXT', 'source_url TEXT', 'cover_text TEXT', 'cover_emblem TEXT', 'cover_bg TEXT', 'cover_image TEXT', 'doc_number TEXT', 'act_date TEXT', 'published_at TEXT', 'external_id TEXT', 'synced_at TEXT', 'sync_status TEXT']) {
    const name = col.split(' ')[0];
    if (!scols.some((c) => c.name === name)) db.exec(`ALTER TABLE shelf_books ADD COLUMN ${col}`);
  }
  // v2.3.0: document version history for the legal repository.
  db.exec(`CREATE TABLE IF NOT EXISTS shelf_book_versions(id INTEGER PRIMARY KEY, book_id INTEGER NOT NULL, version_number INTEGER NOT NULL, snapshot_data TEXT NOT NULL, created_by INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP, commit_message TEXT)`);
  // Backfill: copy legacy content/url -> ru variants if new cols empty (first run after migration)
  try {
    const anyNew = db.prepare("SELECT count(*) as c FROM shelf_books WHERE (content_ru IS NOT NULL OR content_tj IS NOT NULL OR content_en IS NOT NULL)").get() as any;
    if (anyNew.c === 0) {
      db.exec("UPDATE shelf_books SET content_ru = content WHERE content IS NOT NULL AND content_ru IS NULL");
    }
    const anyUrl = db.prepare("SELECT count(*) as c FROM shelf_books WHERE (url_ru IS NOT NULL OR url_tj IS NOT NULL OR url_en IS NOT NULL)").get() as any;
    if (anyUrl.c === 0) {
      db.exec("UPDATE shelf_books SET url_ru = url WHERE url IS NOT NULL AND url_ru IS NULL");
    }
  } catch {}
  } catch { /* already migrated */ }

  // SITE_CMS_AND_LIVE_VISUAL_EDITOR — global site CMS + marquee + visual builder
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS useful_sites(id INTEGER PRIMARY KEY, url TEXT NOT NULL, label_tj TEXT, label_ru TEXT NOT NULL, label_en TEXT, image TEXT, icon TEXT, category TEXT, status TEXT DEFAULT 'published' CHECK(status IN ('draft','published','archived')), sort_order INTEGER DEFAULT 0, language TEXT DEFAULT 'ru', published_at TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
    db.exec(`CREATE TABLE IF NOT EXISTS site_marquee_config(id INTEGER PRIMARY KEY CHECK(id=1), speed INTEGER DEFAULT 36, direction TEXT DEFAULT 'left' CHECK(direction IN ('left','right')), autoplay INTEGER DEFAULT 1, pause_on_hover INTEGER DEFAULT 1, pause_on_focus INTEGER DEFAULT 1, logo_size INTEGER DEFAULT 84, gap INTEGER DEFAULT 12, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
    // Seed marquee config if empty
    const mc = db.prepare('SELECT count(*) as c FROM site_marquee_config').get() as any;
    if (mc.c === 0) db.exec(`INSERT INTO site_marquee_config(id, speed, direction, autoplay, pause_on_hover, pause_on_focus, logo_size, gap) VALUES(1,36,'left',1,1,1,84,12)`);
    // Seed useful_sites from portalLinks.ts if empty
    const uc = db.prepare('SELECT count(*) as c FROM useful_sites').get() as any;
    if (uc.c === 0) {
      const ins = db.prepare(`INSERT INTO useful_sites(url, label_tj, label_ru, label_en, status, sort_order, published_at) VALUES(?,?,?,?,?,?,datetime('now'))`);
      const seed = [
        ['https://president.tj','Президенти ҶТ','Президент РТ','President of RT'],
        ['https://majmilli.tj','Маҷлиси миллӣ','Маджлиси милли','Majlisi Milli'],
        ['https://parlament.tj','Маҷлиси намояндагон','Маджлиси намояндагон','Majlisi Namoyandagon'],
        ['https://constcourt.tj','Суди конститутсионӣ','Конституционный суд','Constitutional Court'],
        ['https://mmih.tj','Маркази миллии қонунгузорӣ','Национальный центр законодательства','National Legislation Centre'],
        ['https://khovar.tj','АМИТ Ховар','НИАТ Ховар','NIAT Khovar'],
        ['https://jumhuriyat.tj','«Ҷумҳурият»','«Джумхурият»','Jumhuriyat'],
      ];
      seed.forEach((s, i) => ins.run(s[0], s[1], s[2], s[3], 'published', i));
    }
    db.exec(`CREATE TABLE IF NOT EXISTS site_sections(id TEXT PRIMARY KEY, key TEXT NOT NULL, title_tj TEXT, title_ru TEXT, title_en TEXT, subtitle_tj TEXT, subtitle_ru TEXT, subtitle_en TEXT, description_tj TEXT, description_ru TEXT, description_en TEXT, image TEXT, icon TEXT, link TEXT, category TEXT, language TEXT DEFAULT 'ru', status TEXT DEFAULT 'published' CHECK(status IN ('draft','published','archived')), sort_order INTEGER DEFAULT 0, visible INTEGER DEFAULT 1, settings TEXT, published_at TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
    db.exec("CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY, value TEXT)");
  db.exec(`CREATE TABLE IF NOT EXISTS site_design_settings(key TEXT PRIMARY KEY, draft_value TEXT, published_value TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
    db.exec(`CREATE TABLE IF NOT EXISTS site_versions(id INTEGER PRIMARY KEY, snapshot_data TEXT NOT NULL, author_id INTEGER, author_name TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, commit_message TEXT, type TEXT DEFAULT 'site_builder')`);
    // Seed homepage sections (hero, news, courts etc.) if empty
    const ins2 = db.prepare(`INSERT OR IGNORE INTO site_sections(id, key, title_ru, title_tj, title_en, category, sort_order, visible, status, settings) VALUES(?,?,?,?,?,?,?,?,?,?)`);
      const defaults: any[] = [
        ['judicial_info','judicial_info','�������� ����������','��������� ���?','Judicial information','������� ��������',0,1,'published','{}'],
        ['quick_actions','quick_actions','������� ��������','����?�� ����?','Quick actions','������� ��������',1,1,'published','{}'],
        ['case_search','case_search','����� ����','?����??� ��������','Case search','������� ��������',2,1,'published','{}'],
        ['my_cases','my_cases','��� ����','��������?�� ���','My cases','������� ��������',3,1,'published','{}'],
        ['mission','mission','������ ����','��?���� ���','Mission','������� ��������',4,1,'published','{}'],
        ['digital_justice','digital_justice','�������� ����������','������� ��?��?','Digital justice','������� ��������',5,1,'published','{}'],
        ['courts','courts','�������� ����','������� ���?','Court network','������� ��������',6,1,'published','{}'],
        ['court_services','court_services','�������� ������','������������?�� ���?','Court services','������� ��������',7,1,'published','{}'],
        ['library','library','����������� ����������','���������� ��������?','E-Library','������� ��������',8,1,'published','{}'],
        ['hero','hero','������� ������','������� ����?','Hero banner','������� ��������',9,1,'published','{}'],
        ['contacts','contacts','��������','�����','Contacts','������� ��������',10,1,'published','{}'],
        ['heroes','heroes','����� ������������','?�?�������� ��?�������','Heroes','������� ��������',11,1,'published','{}'],
        ['useful','useful','�������� �����','������?�� �����','Useful sites','������� ��������',12,1,'published','{}'],
        ['footer','footer','������','���� ������','Footer','������� ��������',13,1,'published','{}'],
      ];
      defaults.forEach((d) => ins2.run(...d));

    const ins3 = db.prepare(`INSERT OR IGNORE INTO site_sections(id, key, title_ru, title_tj, title_en, category, sort_order, visible, status, settings) VALUES(?,?,?,?,?,?,?,?,?,?)`);
     const extraDefaults: any[] = [];

    // Seed design settings (glass intensity etc.)
    const ds = db.prepare('SELECT count(*) as c FROM site_design_settings').get() as any;
    if (ds.c === 0) {
      const ins3 = db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`);
      ins3.run('glass_intensity','0.14','0.14');
      ins3.run('glass_blur','24','24');
      ins3.run('glass_border','0.22','0.22');
      ins3.run('glass_radius','24','24');
      ins3.run('glass_shadow','0.12','0.12');
      ins3.run('gold_accent','#d4a42d','#d4a42d');
      ins3.run('preset','premium','premium');
      ins3.run('background_image_day','/supreme-court-day.jpg','/supreme-court-day.jpg');
      ins3.run('background_image_night','/supreme-court-night.jpg','/supreme-court-night.jpg');}
    // Ensure background images exist even if design_settings already seeded (v2.9.2 → v2.9.3 upgrade)
    try {
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('background_image_day','/supreme-court-day.jpg','/supreme-court-day.jpg');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('background_image_night','/supreme-court-night.jpg','/supreme-court-night.jpg');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('background_position','center','center');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('background_size','cover','cover');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('bg_overlay_opacity','0.12','0.12');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('bg_blur','0','0');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('bg_saturation','100','100');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('bg_brightness','100','100');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('bg_contrast','100','100');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('glass_saturation','160','160');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('glass_highlight','0.42','0.42');
      // Theme reveal transition, ported from Skiper 26. INSERT OR IGNORE only
      // fills a row that does not exist yet, so an editor's saved value is
      // never overwritten on the next boot. See src/hooks/useThemeReveal.ts for
      // the accepted values; anything unrecognised falls back client-side.
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('theme_transition_enabled','1','1');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('theme_transition_variant','circle','circle');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('theme_transition_start','top-right','top-right');
      db.prepare(`INSERT OR IGNORE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)`).run('theme_transition_blur','1','1');
    } catch {}
  } catch (e) { console.error('site cms migration failed', e); }

  // 3D Slider slides & configuration setup
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS slider_3d_slides (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title_tj TEXT NOT NULL,
        title_ru TEXT NOT NULL,
        title_en TEXT,
        summary_tj TEXT,
        summary_ru TEXT,
        summary_en TEXT,
        category_tj TEXT,
        category_ru TEXT,
        category_en TEXT,
        image_url TEXT NOT NULL,
        link_url TEXT,
        date_text TEXT,
        sort_order INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);
    // Per-court scope for curated slides: NULL = portal/Supreme Court slides.
    const slideCols = db.prepare("PRAGMA table_info(slider_3d_slides)").all() as any[];
    if (!slideCols.some((c) => c.name === 'court')) db.exec("ALTER TABLE slider_3d_slides ADD COLUMN court TEXT");
    const sc = db.prepare('SELECT count(*) as c FROM slider_3d_slides').get() as any;
    if (sc.c === 0) {
      console.log('Seeding initial 3D slider slides...');
      const insSlide = db.prepare(`
        INSERT INTO slider_3d_slides (
          title_tj, title_ru, title_en, summary_tj, summary_ru, summary_en,
          category_tj, category_ru, category_en, image_url, link_url, date_text, sort_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      insSlide.run(
        'Тартиби қабули муроҷиатҳои шаҳрвандон дар шакли электронӣ тавассути сомонаи суд.тҷ',
        'Порядок приёма обращений граждан в электронной форме через единый портал sud.tj',
        'Procedure for Receiving Citizen Appeals Electronically via sud.tj Portal',
        'Суди Олии Ҷумҳурии Тоҷикистон дастури навро оид ба пешниҳоди аризаҳои электронӣ ва бақайдгирии фаврӣ нашр намуд.',
        'Верховный суд Республики Таджикистан опубликовал обновленный регламент подачи электронных исковых заявлений.',
        'The Supreme Court published updated guidelines on electronic court claim submissions and instant digital registration.',
        'СУДИ ЭЛЕКТРОНӢ',
        'ЭЛЕКТРОННЫЙ СУД',
        'E-JUSTICE',
        '/supreme-court-night.jpg',
        '/appeals',
        '18.08.2026',
        1,
        1
      );
      insSlide.run(
        'Ҷаласаи Пленуми Суди Олии Ҷумҳурии Тоҷикистон оид ба ҷамъбасти амалияи судӣ',
        'Заседание Пленума Верховного суда Республики Таджикистан по обобщению судебной практики',
        'Plenum Session of the Supreme Court on Summary of Judicial Practice',
        'Дар ҷаласа натиҷаҳои ҷамъбасти амалияи судӣ оид ба татбиқи меъёрҳои қонунгузории оилавӣ ва манзилӣ баррасӣ гардиданд.',
        'Рассмотрены итоги обобщения судебной практики по применению норм семейного и жилищного законодательства.',
        'The session reviewed the consolidation of judicial practice regarding family and housing legislation standards.',
        'ПЛЕНУМИ СУДИ ОЛӢ',
        'ПЛЕНУМ ВЕРХОВНОГО СУДА',
        'SUPREME COURT PLENUM',
        '/supreme-court-day.jpg',
        '/acts',
        '15.08.2026',
        2,
        1
      );
      insSlide.run(
        'Баррасии масъалаҳои дастрасии шахсони дорои маъюбият ба адолати судӣ ва инфрасохтори рақамӣ',
        'Обеспечение доступности правосудия для лиц с инвалидностью и цифровая инфраструктура',
        'Ensuring Equal Access to Justice for Persons with Disabilities and Digital Infrastructure',
        'Ҷорӣ намудани воситаҳои рақамӣ ва интерфейсҳои мутобиқшуда дар биноҳои судҳо ва сомонаҳои расмӣ баррасӣ шуд.',
        'Внедрение цифровых инструментов и адаптивных интерфейсов в зданиях судов и на веб-порталах республики.',
        'Implementation of accessible digital portals and assistive judicial technologies across court branches.',
        'ДАСТРАСИИ СУДӢ',
        'ДОСТУПНОСТЬ ПРАВОСУДИЯ',
        'ACCESS TO JUSTICE',
        '/themis-background.jpg',
        '/news',
        '14.08.2026',
        3,
        1
      );
      insSlide.run(
        'Нашри шумораи нави нашрияи расмии Суди Олии ҶТ таҳти унвони «Мизони Қонун»',
        'Выпуск официального издания Верховного суда «Мизони Қонун»',
        'Release of Supreme Court Official Journal "Mizoni Qonun"',
        'Дар нашри нав мақолаҳои таҳлилии судяҳо, шарҳҳои амалияи кассатсионӣ ва тавсияҳои методӣ нашр гардиданд.',
        'Опубликованы аналитические статьи судей, обзоры кассационной практики и методические рекомендации.',
        'Published analytical judicial articles, cassation reviews, and methodical recommendations for legal practice.',
        'МАТБУОТИ СУДӢ',
        'СУДЕБНАЯ ПЕЧАТЬ',
        'JUDICIAL PRESS',
        '/themis-light-background.jpg',
        '/news',
        '10.08.2026',
        4,
        1
      );
    }
  } catch (e) { console.error('slider_3d migration failed', e); }

const seedDutyData = () => {
  const catCount = db.prepare('SELECT count(*) as c FROM duty_categories').get() as any;
  if (catCount.c === 0) {
    console.log('Seeding duty categories and rules (UNVERIFIED PLACEHOLDERS)...');
    
    // Seed Categories
    const stmtCat = db.prepare('INSERT INTO duty_categories (id, name_ru, name_tj, name_en, requires_amount) VALUES (?, ?, ?, ?, ?)');
    stmtCat.run(1, 'Исковое заявление имущественного характера', 'Аризаи даъвогӣ хусусияти молумулкӣ', 'Statement of claim of property nature', 1);
    stmtCat.run(2, 'Расторжение брака', 'Бекор кардани ақди никоҳ', 'Divorce', 0);
    
    // Seed Rules
    const stmtRule = db.prepare('INSERT INTO duty_rules (category_id, calc_mode, base_rate, min_amount, max_amount, legal_basis) VALUES (?, ?, ?, ?, ?, ?)');
    // 1% of claim amount, min 20 TJS, max 50000 TJS (fake unverified rule)
    stmtRule.run(1, 'PERCENT_WITH_MINMAX', 0.01, 20.0, 50000.0, 'Закон РТ "О государственной пошлине", Статья X (НЕ ПРОВЕРЕНО)');
    // Fixed amount 150 TJS
    stmtRule.run(2, 'FIXED_AMOUNT', 150.0, null, null, 'Закон РТ "О государственной пошлине", Статья Y (НЕ ПРОВЕРЕНО)');

    // Seed Exemptions
    db.prepare('INSERT INTO duty_exemptions (title_ru, title_tj, title_en, legal_basis, description) VALUES (?, ?, ?, ?, ?)').run(
      'Инвалиды I и II групп', 'Маъюбони гурӯҳҳои I ва II', 'Group I and II invalids', 'Статья Z', 'Освобождаются от уплаты по всем делам (НЕ ПРОВЕРЕНО)'
    );
  }
};
seedDutyData();

const seedContentData = () => {
  const newsCount = db.prepare("SELECT count(*) as c FROM content WHERE type='news'").get() as any;
  if (newsCount.c === 0) {
    console.log('Seeding initial news...');
    const stmt = db.prepare("INSERT INTO content(type, slug, title_ru, excerpt_ru, status, published_at) VALUES(?, ?, ?, ?, ?, ?)");
    stmt.run('news', 'news-1', 'ВОКУНИШИ СУДИ ОЛӢ ВОБАСТА БА НАВОРЕ...', 'Ба маълумоти шаҳрвандон расонида мешавад...', 'published', new Date().toISOString());
    stmt.run('news', 'news-2', 'ИШТИРОК ДАР ЧОРАБИНӢ ҶИҲАТИ ТАЪМИНИ ИҶРОИ...', 'Дар доираи ҳамкориҳои байналмилалӣ...', 'published', new Date().toISOString());
    stmt.run('news', 'news-3', 'РАВАНДИ ОБОДОНӢ ВА ФАЪОЛИЯТИ СУДИ ШАҲРИ ВАҲДАТ', 'Бо мақсади шиносоӣ бо фаъолияти судҳо...', 'published', new Date().toISOString());
  }

  const actsCount = db.prepare("SELECT count(*) as c FROM judicial_acts").get() as any;
  if (actsCount.c === 0) {
    console.log('Seeding initial judicial acts...');
    const stmt = db.prepare("INSERT INTO judicial_acts(title_ru, doc_number, doc_type, category, status, published_at) VALUES(?, ?, ?, ?, ?, ?)");
    stmt.run('Намунаи аризаи даъвогӣ дар бораи бекор кардани ақди никоҳ', '№123-2023', 'Аризаи даъвогӣ', 'Оила', 'published', new Date().toISOString());
    stmt.run('Намунаи аризаи даъвогӣ дар бораи рӯёнидани алимент', '№124-2023', 'Аризаи даъвогӣ', 'Оила', 'published', new Date().toISOString());
    stmt.run('Намунаи аризаи даъвогӣ дар бораи барқарор кардан ба кор', '№125-2023', 'Аризаи даъвогӣ', 'Меҳнат', 'published', new Date().toISOString());
  }

  const leaderCount = db.prepare('SELECT count(*) as c FROM leadership').get() as any;
  const LEADERSHIP_SEED = [
    {
      nameTj: 'Мирзозода Рустам Пираҳмад', nameRu: 'Мирзозода Рустам Пирахмад', nameEn: 'Mirzozoda Rustam Pirahmad',
      titleTj: 'Раиси Суди Олӣ', titleRu: 'Председатель Верховного суда', titleEn: 'Chief Justice of the Supreme Court',
      bioTj: 'Роҳбарии умумии фаъолияти Суди Олӣ, раёсати Пленум ва Раёсати Суди Олии Ҷумҳурии Тоҷикистон, назорати иҷрои қонунҳо ва ташкили фаъолияти ҳокимияти судӣ.',
      bioRu: 'Общее руководство деятельностью Верховного суда, председательствование на заседаниях Пленума и Президиума Верховного суда Республики Таджикистан.',
      bioEn: 'Overall leadership of the Supreme Court, presiding over Plenum and Presidium sessions, and judicial administration of the Republic of Tajikistan.',
    },
    {
      nameTj: 'Лутфуллозода Шавкат', nameRu: 'Лутфуллозода Шавкат', nameEn: 'Lutfullozoda Shavkat',
      titleTj: 'Муовини якуми Раис', titleRu: 'Первый заместитель Председателя', titleEn: 'First Deputy Chief Justice',
      bioTj: 'Ҳамоҳангсозии фаъолияти коллегияҳои судӣ, назорати ташкили мурофиаҳои судӣ ва иҷрои қарорҳои дастурии Пленуми Суди Олӣ.',
      bioRu: 'Координация работы судебных коллегий и надзор за надлежащим отправлением правосудия.',
      bioEn: 'Coordination of specialized collegiums, supervisory audits, and procedural compliance.',
    },
    {
      nameTj: 'Тағозода Абдуқаҳҳор Саидмурод', nameRu: 'Тагозода Абдукаххор Саидмурод', nameEn: 'Tagozoda Abdukahhor Saidmurod',
      titleTj: 'Муовини Раис', titleRu: 'Заместитель Председателя', titleEn: 'Deputy Chief Justice',
      bioTj: 'Роҳбарӣ ва назорат аз болои баррасии парвандаҳои маданӣ ва оилавӣ дар зинаҳои аввал, кассатсионӣ ва назоратӣ.',
      bioRu: 'Руководство и надзор за рассмотрением гражданских и семейных дел в первой, кассационной и надзорной инстанциях.',
      bioEn: 'Leadership and oversight of civil and family cases across first-instance, cassation, and supervisory reviews.',
    },
    {
      nameTj: 'Раҷабзода Ҳотам Назар', nameRu: 'Раджабзода Хотам Назар', nameEn: 'Rajabzoda Hotam Nazar',
      titleTj: 'Муовини Раис-Раиси коллегияи ҳарбӣ', titleRu: 'Заместитель Председателя - Председатель военной коллегии', titleEn: 'Deputy Chief Justice - Chairman of the Military Collegium',
      bioTj: 'Роҳбарии коллегияи ҳарбӣ, назорати фаъолияти судҳои ҳарбии гарнизонҳо ва ташкили қабули шаҳрвандон.',
      bioRu: 'Руководство военной коллегией, надзор за деятельностью военных судов гарнизонов и организация приёма граждан.',
      bioEn: 'Leadership of the military collegium, oversight of garrison military courts, and coordination of citizen reception schedule.',
    },
  ];
  if (leaderCount.c === 0) {
    console.log('Seeding initial leadership...');
    const insertLeader = db.prepare('INSERT INTO leadership (name_tj, name_ru, name_en, title_tj, title_ru, title_en, bio_tj, bio_ru, bio_en, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    LEADERSHIP_SEED.forEach((l, i) =>
      insertLeader.run(l.nameTj, l.nameRu, l.nameEn, l.titleTj, l.titleRu, l.titleEn, l.bioTj, l.bioRu, l.bioEn, '/assets/symbols/themis-sculpture.jpg', i + 1)
    );
  }
  // Older databases were seeded without biographies: fill only the rows whose
  // bio columns are still empty, so any content edited in the CMS is kept.
  const fillLeaderBio = db.prepare(
    "UPDATE leadership SET bio_tj = COALESCE(NULLIF(bio_tj, ''), ?), bio_ru = COALESCE(NULLIF(bio_ru, ''), ?), bio_en = COALESCE(NULLIF(bio_en, ''), ?) WHERE name_en = ? AND (bio_tj IS NULL OR bio_tj = '' OR bio_ru IS NULL OR bio_ru = '' OR bio_en IS NULL OR bio_en = '')"
  );
  LEADERSHIP_SEED.forEach((l) => fillLeaderBio.run(l.bioTj, l.bioRu, l.bioEn, l.nameEn));

  const seedTyped = (type: string, rows: Array<[string, string, string, string, string?]>) => {
    const c = db.prepare('SELECT count(*) as c FROM content WHERE type=?').get(type) as any;
    if (c.c !== 0) return;
    console.log(`Seeding ${type}...`);
    const stmt = db.prepare('INSERT INTO content(type, slug, title_ru, title_tj, title_en, excerpt_ru, status, published_at, region) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)');
    const now = new Date().toISOString();
    rows.forEach(([slug, ru, tj, en, region], i) => stmt.run(type, slug, ru, tj, en, ru, 'published', new Date(Date.now() - i * 86400000).toISOString(), region || null));
  };
  seedTyped('announcement', [
    ['ozmun-2026', 'ОЗМУН БАРОИ ИШҒОЛИ МАНСАБҲОИ ХОЛИИ МАЪМУРИИ ХИЗМАТИ ДАВЛАТӢ', 'ОЗМУН БАРОИ ИШҒОЛИ МАНСАБҲОИ ХОЛИИ МАЪМУРИИ ХИЗМАТИ ДАВЛАТӢ', 'Competition for vacant administrative civil service positions', null],
    ['natijai-ozmun', 'НАТИҶАИ ОЗМУН', 'НАТИҶАИ ОЗМУН', 'Competition results', null],
    ['ruykhati-rasmii-somona', 'РӮЙХАТИ РАСМИИ СОМОНА ВА ПОЧТАҲОИ ЭЛЕКТРОНИИ СУДҲОИ ҶУМҲУРӢ', 'РӮЙХАТИ РАСМИИ СОМОНА ВА ПОЧТАҲОИ ЭЛЕКТРОНИИ СУДҲОИ ҶУМҲУРӢ', 'Official list of court websites and e-mails', null],
  ]);
  seedTyped('vacancy', [
    ['kotibi-majlisi-sudi', 'Секретарь судебного заседания — Верховный суд Республики Таджикистан', 'Котиби маҷлиси судӣ — Суди Олии Ҷумҳурии Тоҷикистон', 'Court session secretary — Supreme Court of Tajikistan', null],
    ['mutakhassis-dastgoh', 'Специалист аппарата суда — Согдийская область', 'Мутахассиси дастгоҳи суди — вилояти Суғд', 'Court apparatus specialist — Sughd region', 'sugd'],
    ['mushoviri-huquqi', 'Юрисконсульт — город Душанбе', 'Мушовири ҳуқуқӣ — шаҳри Душанбе', 'Legal adviser — Dushanbe', 'dushanbe'],
  ]);
  seedTyped('journal', [
    ['nashriya-2026-2', 'Нашрияи Суди Олӣ, №2 (2026)', 'Нашрияи Суди Олӣ, №2 (2026)', 'Supreme Court Journal, No. 2 (2026)', null],
    ['nashriya-2026-1', 'Нашрияи Суди Олӣ, №1 (2026)', 'Нашрияи Суди Олӣ, №1 (2026)', 'Supreme Court Journal, No. 1 (2026)', null],
  ]);
  // The seeded journal issues were created with empty bodies, so their detail
  // pages showed only a heading. Fill the blank bodies (only when still empty)
  // with the issue annotation; edited issues are never overwritten.
  const JOURNAL_BODIES = [
    {
      slug: 'nashriya-2026-2',
      ru: 'Очередной выпуск официального периодического издания Верховного суда Республики Таджикистан.\n\nВ номере публикуются постановления Пленума, обзоры судебной практики, разъяснения по применению законодательства и материалы о деятельности судов.',
      tj: 'Нашрияи навбатии расмии Суди Олии Ҷумҳурии Тоҷикистон.\n\nДар шумора қарорҳои Пленум, шарҳи амалияи судӣ, тавзеҳот оид ба татбиқи қонунгузорӣ ва маводи фаъолияти судҳо нашр мешаванд.',
      en: 'The next issue of the official periodical of the Supreme Court of the Republic of Tajikistan.\n\nIt features Plenum resolutions, reviews of judicial practice, clarifications on legislation, and court news.',
    },
    {
      slug: 'nashriya-2026-1',
      ru: 'Первый выпуск официального периодического издания Верховного суда Республики Таджикистан в 2026 году.\n\nВ номере публикуются постановления Пленума, обзоры судебной практики, разъяснения по применению законодательства и материалы о деятельности судов.',
      tj: 'Шумораи якуми нашрияи расмии Суди Олии Ҷумҳурии Тоҷикистон дар соли 2026.\n\nДар шумора қарорҳои Пленум, шарҳи амалияи судӣ, тавзеҳот оид ба татбиқи қонунгузорӣ ва маводи фаъолияти судҳо нашр мешаванд.',
      en: 'The first 2026 issue of the official periodical of the Supreme Court of the Republic of Tajikistan.\n\nIt features Plenum resolutions, reviews of judicial practice, clarifications on legislation, and court news.',
    },
  ];
  const fillJournalBody = db.prepare(
    "UPDATE content SET body_ru = COALESCE(NULLIF(body_ru, ''), ?), body_tj = COALESCE(NULLIF(body_tj, ''), ?), body_en = COALESCE(NULLIF(body_en, ''), ?) WHERE type = 'journal' AND slug = ? AND (body_ru IS NULL OR body_ru = '' OR body_tj IS NULL OR body_tj = '' OR body_en IS NULL OR body_en = '')"
  );
  JOURNAL_BODIES.forEach((j) => fillJournalBody.run(j.ru, j.tj, j.en, j.slug));

  // The first vacancy seed copied the Tajik title into title_ru and left the
  // bodies and excerpts empty, so the detail pages showed a repeated title and
  // nothing else. Fill blank bodies and excerpts, and repair seeded titles only
  // while the row still carries the original seed wording — CMS edits win.
  const VACANCY_CONTENT = [
    {
      slug: 'kotibi-majlisi-sudi',
      oldTitle: 'Котиби маҷлиси судӣ — Суди Олӣ',
      oldEn: 'Court session secretary — Supreme Court',
      titleRu: 'Секретарь судебного заседания — Верховный суд Республики Таджикистан',
      titleTj: 'Котиби маҷлиси судӣ — Суди Олии Ҷумҳурии Тоҷикистон',
      titleEn: 'Court session secretary — Supreme Court of Tajikistan',
      excerptRu: 'Верховный суд Республики Таджикистан объявляет конкурс на должность секретаря судебного заседания. Документы принимаются в течение 15 дней со дня публикации объявления.',
      excerptTj: 'Суди Олии Ҷумҳурии Тоҷикистон ба озмун барои вазифаи котиби маҷлиси судӣ эълон мекунад. Ҳуҷҷатҳо дар давоми 15 рӯз аз рӯзи нашри эълон қабул карда мешаванд.',
      excerptEn: 'The Supreme Court of Tajikistan announces a competition for a court session secretary position. Applications are accepted within 15 days of publication.',
      bodyRu: [
        '## О вакансии',
        'В аппарате Верховного суда Республики Таджикистан открыта вакансия секретаря судебного заседания. Секретарь обеспечивает подготовку и ведение протокола судебного заседания в соответствии с процессуальным законодательством Республики Таджикистан.',
        '',
        '## Требования',
        '- высшее юридическое образование;',
        '- знание Конституции Республики Таджикистан, процессуального законодательства и законодательства о судоустройстве;',
        '- уверенные навыки работы с компьютером и электронными системами документооборота;',
        '- грамотная устная и письменная речь на государственном языке; знание русского языка приветствуется;',
        '- отсутствие судимости и обстоятельств, препятствующих государственной службе.',
        '',
        '## Обязанности',
        '- подготовка материалов дела к судебному заседанию;',
        '- ведение протокола судебного заседания и оформление процессуальных документов;',
        '- соблюдение сроков и порядка направления судебных извещений;',
        '- работа с обращениями и запросами в пределах компетенции;',
        '- выполнение поручений председательствующего судьи.',
        '',
        '## Условия',
        '- государственная гражданская служба в соответствии с законодательством Республики Таджикистан;',
        '- официальное трудоустройство, ежегодный оплачиваемый отпуск и социальные гарантии;',
        '- испытательный срок — до трёх месяцев;',
        '- режим работы — в пределах регламента суда.',
        '',
        '## Как подать документы',
        '- заявление на имя Председателя Верховного суда Республики Таджикистан;',
        '- личный листок по учёту кадров и автобиография;',
        '- копии документов об образовании и приложения к ним;',
        '- копия паспорта и военного билета (при наличии);',
        '- медицинская справка установленной формы.',
        'Документы принимаются в течение 15 дней со дня опубликования объявления через электронную приёмную портала или в приёмной Верховного суда. Контактные данные уточняйте в разделе «Контакты».',
      ].join('\n'),
      bodyTj: [
        '## Дар бораи ҷойи корӣ',
        'Дар дастгоҳи Суди Олии Ҷумҳурии Тоҷикистон ҷойи кории котиби маҷлиси судӣ кушода аст. Котиб омодагӣ ва пешбурди протоколи маҷлиси судро мувофиқи қонунгузории мурофиавии Ҷумҳурии Тоҷикистон таъмин менамояд.',
        '',
        '## Талабот',
        '- маълумоти олии ҳуқуқӣ;',
        '- дониши Конститутсияи Ҷумҳурии Тоҷикистон, қонунгузории мурофиавӣ ва қонунгузорӣ дар бораи сохтори судҳо;',
        '- малакаи боварбахши кор бо компютер ва системаҳои электронии ҳуҷҷатгузорӣ;',
        '- нутқи шифоҳӣ ва хаттии саводнок ба забони давлатӣ; дониши забони русӣ афзалият дорад;',
        '- набудани сабқати судӣ ва ҳолатҳое, ки ба хизмати давлатӣ монеъ мешаванд.',
        '',
        '## Вазифаҳо',
        '- омода намудани маводи парванда ба маҷлиси судӣ;',
        '- пешбурди протоколи маҷлиси судӣ ва тартиб додани ҳуҷҷатҳои мурофиавӣ;',
        '- риояи муҳлат ва тартиби фиристодани хабарномаҳои судӣ;',
        '- кор бо муроҷиатҳо ва дархостҳо дар доираи салоҳият;',
        '- иҷрои супоришҳои судяи раис.',
        '',
        '## Шароит',
        '- хизмати давлатии шаҳрвандӣ мувофиқи қонунгузории Ҷумҳурии Тоҷикистон;',
        '- шуғли расмӣ, рухсатии ҳарсолаи пардохтшаванда ва кафолатҳои иҷтимоӣ;',
        '- муҳлати озмоишӣ — то се моҳ;',
        '- тартиби корӣ — дар доираи низомномаи суд.',
        '',
        '## Тартиби пешниҳоди ҳуҷҷатҳо',
        '- ариза ба номи Раиси Суди Олии Ҷумҳурии Тоҷикистон;',
        '- варақаи шахсии баҳисобгирии кадрҳо ва тарҷумаи ҳол;',
        '- нусхаҳои ҳуҷҷатҳои маълумот ва замимаҳои онҳо;',
        '- нусхаи шиноснома ва билети ҳарбӣ (ҳангоми мавҷудияти он);',
        '- маълумотномаи тиббии шакли муқарраршуда.',
        'Ҳуҷҷатҳо дар давоми 15 рӯз аз рӯзи нашри эълон тавассути қабулгоҳи электронии портал ё дар қабулгоҳи Суди Олӣ қабул карда мешаванд. Маълумоти тамосро дар бахши «Тамос» муайян намоед.',
      ].join('\n'),
      bodyEn: [
        '## About the vacancy',
        'The Supreme Court of the Republic of Tajikistan announces a vacancy for a court session secretary. The secretary prepares and maintains the minutes of court hearings in accordance with the procedural legislation of Tajikistan.',
        '',
        '## Requirements',
        '- higher legal education;',
        '- knowledge of the Constitution of Tajikistan, procedural legislation and legislation on the judicial system;',
        '- confident computer skills and experience with electronic document management systems;',
        '- accurate oral and written communication in the state language; knowledge of Russian is an advantage;',
        '- no criminal record or other circumstances preventing public service.',
        '',
        '## Responsibilities',
        '- preparing case materials for court hearings;',
        '- maintaining the minutes of court hearings and drafting procedural documents;',
        '- observing deadlines and procedures for sending court notices;',
        '- handling appeals and requests within the scope of competence;',
        '- carrying out instructions of the presiding judge.',
        '',
        '## Conditions',
        '- state civil service in accordance with the legislation of Tajikistan;',
        '- formal employment, annual paid leave and social guarantees;',
        '- probation period — up to three months;',
        '- working hours in accordance with the court regulations.',
        '',
        '## How to apply',
        '- application addressed to the Chief Justice of the Supreme Court of Tajikistan;',
        '- personnel record sheet and autobiography;',
        '- copies of education documents and their annexes;',
        '- copy of passport and military ID (if available);',
        '- medical certificate of the established form.',
        'Documents are accepted within 15 days of publication through the portal\'s electronic reception or at the Supreme Court reception. Contact details are available in the Contacts section.',
      ].join('\n'),
    },
    {
      slug: 'mutakhassis-dastgoh',
      oldTitle: 'Мутахассиси дастгоҳи суд — вилояти Суғд',
      oldEn: 'Court apparatus specialist — Sughd region',
      titleRu: 'Специалист аппарата суда — Согдийская область',
      titleTj: 'Мутахассиси дастгоҳи суди — вилояти Суғд',
      titleEn: 'Court apparatus specialist — Sughd region',
      excerptRu: 'Аппарат суда Согдийской области приглашает специалиста для организационного и документационного обеспечения судебной деятельности.',
      excerptTj: 'Дастгоҳи суди вилояти Суғд мутахассисро барои таъмини ташкилӣ ва ҳуҷҷатгузории фаъолияти судӣ даъват менамояд.',
      excerptEn: 'The Sughd regional court apparatus invites a specialist to support organisational and records management of judicial activities.',
      bodyRu: [
        '## О вакансии',
        'В аппарате суда Согдийской области открыта вакансия специалиста по организационному и документационному обеспечению судебной деятельности.',
        '',
        '## Требования',
        '- высшее образование (юридическое, управленческое или экономическое);',
        '- знание законодательства о государственной службе и судоустройстве;',
        '- уверенное владение офисными программами и электронным документооборотом;',
        '- умение работать с обращениями граждан и вести деловую переписку;',
        '- ответственность, внимательность и навыки командной работы.',
        '',
        '## Обязанности',
        '- организационное обеспечение заседаний и приёма граждан;',
        '- регистрация, учёт и хранение входящей и исходящей документации;',
        '- подготовка проектов писем, справок и аналитических материалов;',
        '- взаимодействие с государственными органами и организациями;',
        '- ведение кадрового и хозяйственного делопроизводства в пределах компетенции.',
        '',
        '## Условия',
        '- приём на государственную гражданскую службу на конкурсной основе;',
        '- официальное трудоустройство и социальные гарантии;',
        '- возможность профессионального развития и повышения квалификации;',
        '- рабочее место в здании суда Согдийской области.',
        '',
        '## Как подать документы',
        '- заявление об участии в конкурсе;',
        '- резюме и автобиография;',
        '- копии дипломов и приложений к ним;',
        '- копия паспорта;',
        '- медицинская справка и справка об отсутствии судимости.',
        'Документы подаются в течение 15 дней со дня опубликования объявления через электронную приёмную портала или в приёмной суда. Контактные данные уточняйте в разделе «Контакты».',
      ].join('\n'),
      bodyTj: [
        '## Дар бораи ҷойи корӣ',
        'Дар дастгоҳи суди вилояти Суғд ҷойи кории мутахассис оид ба таъмини ташкилӣ ва ҳуҷҷатгузории фаъолияти судӣ кушода аст.',
        '',
        '## Талабот',
        '- маълумоти олӣ (ҳуқуқӣ, идоракунӣ ё иқтисодӣ);',
        '- дониши қонунгузорӣ дар бораи хизмати давлатӣ ва сохтори судҳо;',
        '- дониши боварбахши барномаҳои офисӣ ва ҳуҷҷатгузории электронӣ;',
        '- қобилияти кор бо муроҷиатҳои шаҳрвандон ва пешбурди мукотибаи корӣ;',
        '- масъулиятшиносӣ, диққатнокӣ ва малакаи кор дар гурӯҳ.',
        '',
        '## Вазифаҳо',
        '- таъмини ташкилии маҷлисҳо ва қабули шаҳрвандон;',
        '- бақайдгирӣ, баҳисобгирӣ ва нигоҳдории ҳуҷҷатҳои воридотӣ ва содиротӣ;',
        '- омода намудани лоиҳаҳои мактубҳо, маълумотномаҳо ва маводи таҳлилӣ;',
        '- ҳамкорӣ бо мақомоти давлатӣ ва ташкилотҳо;',
        '- пешбурди коргузории кадрӣ ва хоҷагӣ дар доираи салоҳият.',
        '',
        '## Шароит',
        '- қабул ба хизмати давлатии шаҳрвандӣ дар асоси озмун;',
        '- шуғли расмӣ ва кафолатҳои иҷтимоӣ;',
        '- имкони рушди касбӣ ва такмили ихтисос;',
        '- ҷойи корӣ дар бинои суди вилояти Суғд.',
        '',
        '## Тартиби пешниҳоди ҳуҷҷатҳо',
        '- ариза барои иштирок дар озмун;',
        '- резюме ва тарҷумаи ҳол;',
        '- нусхаҳои дипломҳо ва замимаҳои онҳо;',
        '- нусхаи шиноснома;',
        '- маълумотномаи тиббӣ ва маълумотнома дар бораи набудани сабқати судӣ.',
        'Ҳуҷҷатҳо дар давоми 15 рӯз аз рӯзи нашри эълон тавассути қабулгоҳи электронии портал ё дар қабулгоҳи суд пешниҳод карда мешаванд. Маълумоти тамосро дар бахши «Тамос» муайян намоед.',
      ].join('\n'),
      bodyEn: [
        '## About the vacancy',
        'The court apparatus of Sughd region announces a vacancy for a specialist in organisational and records support of judicial activities.',
        '',
        '## Requirements',
        '- higher education (law, public administration or economics);',
        '- knowledge of civil service and judicial system legislation;',
        '- confident use of office software and electronic document management;',
        '- ability to handle citizen appeals and business correspondence;',
        '- responsibility, attention to detail and teamwork skills.',
        '',
        '## Responsibilities',
        '- organisational support for hearings and citizen reception;',
        '- registration, accounting and storage of incoming and outgoing documents;',
        '- drafting letters, certificates and analytical materials;',
        '- liaison with state bodies and organisations;',
        '- personnel and administrative record-keeping within the scope of competence.',
        '',
        '## Conditions',
        '- admission to the state civil service on a competitive basis;',
        '- formal employment and social guarantees;',
        '- opportunities for professional development and advanced training;',
        '- workplace in the Sughd regional court building.',
        '',
        '## How to apply',
        '- application for participation in the competition;',
        '- CV and autobiography;',
        '- copies of diplomas and transcripts;',
        '- copy of passport;',
        '- medical certificate and criminal record clearance certificate.',
        'Documents are accepted within 15 days of publication through the portal\'s electronic reception or at the court reception. Contact details are available in the Contacts section.',
      ].join('\n'),
    },
    {
      slug: 'mushoviri-huquqi',
      oldTitle: 'Мушовири ҳуқуқӣ — шаҳри Душанбе',
      oldEn: 'Legal adviser — Dushanbe',
      titleRu: 'Юрисконсульт — город Душанбе',
      titleTj: 'Мушовири ҳуқуқӣ — шаҳри Душанбе',
      titleEn: 'Legal adviser — Dushanbe',
      excerptRu: 'Верховный суд Республики Таджикистан приглашает юрисконсульта для правовой экспертизы проектов документов и консультирования по вопросам законодательства.',
      excerptTj: 'Суди Олии Ҷумҳурии Тоҷикистон мушовири ҳуқуқиро барои коршиносии ҳуқуқии лоиҳаҳои ҳуҷҷатҳо ва машварат оид ба масъалаҳои қонунгузорӣ даъват менамояд.',
      excerptEn: 'The Supreme Court of Tajikistan invites a legal adviser for legal review of draft documents and consultation on legislation.',
      bodyRu: [
        '## О вакансии',
        'Верховный суд Республики Таджикистан приглашает юрисконсульта для правового сопровождения деятельности суда, экспертизы проектов документов и консультирования по вопросам применения законодательства.',
        '',
        '## Требования',
        '- высшее юридическое образование;',
        '- стаж работы по юридической специальности не менее двух лет;',
        '- глубокое знание Конституции Республики Таджикистан, гражданского, административного и процессуального законодательства;',
        '- навыки подготовки правовых заключений и работы с нормативными актами;',
        '- уверенное владение компьютером и правовыми информационными системами.',
        '',
        '## Обязанности',
        '- правовая экспертиза проектов договоров, приказов и иных документов;',
        '- подготовка правовых заключений и справок по вопросам деятельности суда;',
        '- консультирование структурных подразделений по вопросам законодательства;',
        '- участие в обобщении судебной практики и подготовке аналитических материалов;',
        '- содействие в разработке внутренних регламентов и инструкций.',
        '',
        '## Условия',
        '- государственная гражданская служба в соответствии с законодательством Республики Таджикистан;',
        '- официальное трудоустройство, оплачиваемый отпуск и социальные гарантии;',
        '- профессиональное развитие и участие в обучающих программах;',
        '- рабочее место в аппарате Верховного суда в городе Душанбе.',
        '',
        '## Как подать документы',
        '- заявление на имя Председателя Верховного суда Республики Таджикистан;',
        '- резюме и автобиография;',
        '- копии документов об образовании и трудовой книжки;',
        '- копия паспорта;',
        '- медицинская справка и справка об отсутствии судимости.',
        'Документы принимаются в течение 15 дней со дня опубликования объявления через электронную приёмную портала или в приёмной Верховного суда. Контактные данные уточняйте в разделе «Контакты».',
      ].join('\n'),
      bodyTj: [
        '## Дар бораи ҷойи корӣ',
        'Суди Олии Ҷумҳурии Тоҷикистон мушовири ҳуқуқиро барои дастгирии ҳуқуқии фаъолияти суд, коршиносии лоиҳаҳои ҳуҷҷатҳо ва машварат оид ба татбиқи қонунгузорӣ даъват менамояд.',
        '',
        '## Талабот',
        '- маълумоти олии ҳуқуқӣ;',
        '- собиқаи корӣ аз рӯи ихтисоси ҳуқуқӣ на камтар аз ду сол;',
        '- дониши амиқи Конститутсияи Ҷумҳурии Тоҷикистон, қонунгузории гражданӣ, маъмурӣ ва мурофиавӣ;',
        '- малакаи омода намудани хулосаҳои ҳуқуқӣ ва кор бо санадҳои меъёрӣ;',
        '- дониши боварбахши компютер ва системаҳои иттилоотии ҳуқуқӣ.',
        '',
        '## Вазифаҳо',
        '- коршиносии ҳуқуқии лоиҳаҳои шартномаҳо, фармоишҳо ва дигар ҳуҷҷатҳо;',
        '- омода намудани хулосаҳо ва маълумотномаҳои ҳуқуқӣ оид ба масъалаҳои фаъолияти суд;',
        '- машварат додани сохторҳои воҳидҳо оид ба масъалаҳои қонунгузорӣ;',
        '- иштирок дар ҷамъбасти амалияи судӣ ва омода намудани маводи таҳлилӣ;',
        '- мусоидат дар таҳияи низомномаҳо ва дастурҳои дохилӣ.',
        '',
        '## Шароит',
        '- хизмати давлатии шаҳрвандӣ мувофиқи қонунгузории Ҷумҳурии Тоҷикистон;',
        '- шуғли расмӣ, рухсатии пардохтшаванда ва кафолатҳои иҷтимоӣ;',
        '- рушди касбӣ ва иштирок дар барномаҳои омӯзишӣ;',
        '- ҷойи корӣ дар дастгоҳи Суди Олӣ дар шаҳри Душанбе.',
        '',
        '## Тартиби пешниҳоди ҳуҷҷатҳо',
        '- ариза ба номи Раиси Суди Олии Ҷумҳурии Тоҷикистон;',
        '- резюме ва тарҷумаи ҳол;',
        '- нусхаҳои ҳуҷҷатҳои маълумот ва варақаи меҳнатӣ;',
        '- нусхаи шиноснома;',
        '- маълумотномаи тиббӣ ва маълумотнома дар бораи набудани сабқати судӣ.',
        'Ҳуҷҷатҳо дар давоми 15 рӯз аз рӯзи нашри эълон тавассути қабулгоҳи электронии портал ё дар қабулгоҳи Суди Олӣ қабул карда мешаванд. Маълумоти тамосро дар бахши «Тамос» муайян намоед.',
      ].join('\n'),
      bodyEn: [
        '## About the vacancy',
        'The Supreme Court of the Republic of Tajikistan invites a legal adviser to support the court\'s legal activities, review draft documents and advise on the application of legislation.',
        '',
        '## Requirements',
        '- higher legal education;',
        '- at least two years of professional legal experience;',
        '- thorough knowledge of the Constitution of Tajikistan, civil, administrative and procedural legislation;',
        '- skills in preparing legal opinions and working with normative acts;',
        '- confident command of computers and legal information systems.',
        '',
        '## Responsibilities',
        '- legal review of draft contracts, orders and other documents;',
        '- preparation of legal opinions and memoranda on the court\'s activities;',
        '- advising structural units on legislative matters;',
        '- participation in summarising judicial practice and preparing analytical materials;',
        '- assistance in developing internal regulations and guidelines.',
        '',
        '## Conditions',
        '- state civil service in accordance with the legislation of Tajikistan;',
        '- formal employment, paid leave and social guarantees;',
        '- professional development and participation in training programmes;',
        '- workplace at the Supreme Court apparatus in Dushanbe.',
        '',
        '## How to apply',
        '- application addressed to the Chief Justice of the Supreme Court of Tajikistan;',
        '- CV and autobiography;',
        '- copies of education documents and employment record;',
        '- copy of passport;',
        '- medical certificate and criminal record clearance certificate.',
        'Documents are accepted within 15 days of publication through the portal\'s electronic reception or at the Supreme Court reception. Contact details are available in the Contacts section.',
      ].join('\n'),
    },
  ];
  const fixVacancyTitle = db.prepare(
    `UPDATE content SET
       title_ru = CASE WHEN title_ru = ? THEN ? ELSE title_ru END,
       title_tj = CASE WHEN title_tj IS NULL OR title_tj = '' OR title_tj = ? THEN ? ELSE title_tj END,
       title_en = CASE WHEN title_en IS NULL OR title_en = '' OR title_en = ? THEN ? ELSE title_en END,
       excerpt_ru = CASE WHEN excerpt_ru IS NULL OR excerpt_ru = '' OR excerpt_ru = ? OR excerpt_ru = ? THEN ? ELSE excerpt_ru END,
       excerpt_tj = CASE WHEN excerpt_tj IS NULL OR excerpt_tj = '' OR excerpt_tj = ? THEN ? ELSE excerpt_tj END,
       excerpt_en = CASE WHEN excerpt_en IS NULL OR excerpt_en = '' OR excerpt_en = ? THEN ? ELSE excerpt_en END
     WHERE type = 'vacancy' AND slug = ?`
  );
  const fillVacancyBody = db.prepare(
    "UPDATE content SET body_ru = COALESCE(NULLIF(body_ru, ''), ?), body_tj = COALESCE(NULLIF(body_tj, ''), ?), body_en = COALESCE(NULLIF(body_en, ''), ?) WHERE type = 'vacancy' AND slug = ? AND (body_ru IS NULL OR body_ru = '' OR body_tj IS NULL OR body_tj = '' OR body_en IS NULL OR body_en = '')"
  );
  VACANCY_CONTENT.forEach((v) => {
    fixVacancyTitle.run(
      v.oldTitle, v.titleRu,
      v.oldTitle, v.titleTj,
      v.oldEn, v.titleEn,
      v.oldTitle, v.titleRu, v.excerptRu,
      v.oldTitle, v.excerptTj,
      v.oldEn, v.excerptEn,
      v.slug
    );
    fillVacancyBody.run(v.bodyRu, v.bodyTj, v.bodyEn, v.slug);
  });

  // Dushanbe city court portal content (real items from dushanbe.sud.tj)
  const seedRegional = () => {
    const ins = db.prepare("INSERT OR IGNORE INTO content(type, slug, title_ru, title_tj, title_en, excerpt_ru, status, published_at, region, court) VALUES(?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)");
    ins.run('announcement', 'dushanbe-kassatsiya-25-08-2026', 'Рӯйхати парвандаҳои маданӣ, ки дар коллегияи кассатсионӣ санаи 25 августи соли 2026 баррасӣ мегарданд', 'Рӯйхати парвандаҳои маданӣ, ки дар коллегияи кассатсионӣ санаи 25 августи соли 2026 баррасӣ мегарданд', 'Civil cases before the cassation collegium on 25 August 2026', 'Коллегияи кассатсионии суди шаҳри Душанбе', '2026-08-24T08:00:00.000Z', 'dushanbe_rrp', 'dushanbe');
    ins.run('announcement', 'dushanbe-plenum-omuzish-08-2026', 'Рафти омӯзиши қарорҳои Пленуми Суди Олии ҶТ дар суди шаҳри Душанбе', 'Рафти омӯзиши қарорҳои Пленуми Суди Олии ҶТ дар суди шаҳри Душанбе', 'Study of Supreme Court Plenum decisions at Dushanbe City Court', 'Омӯзиши қарорҳои Пленум', '2026-08-21T08:00:00.000Z', 'dushanbe_rrp', 'dushanbe');
    ins.run('announcement', 'dushanbe-smm-qatnama-2026', 'Қатъномаи СММ дар бораи Даҳсолаи таҳкими сулҳ ба барои наслҳои оянда', 'Қатъномаи СММ дар бораи Даҳсолаи таҳкими сулҳ ба барои наслҳои оянда', 'UN resolution on the Decade for peace for future generations', 'Қатъномаи СММ', '2026-08-19T08:00:00.000Z', 'dushanbe_rrp', 'dushanbe');
    ins.run('announcement', 'dushanbe-payomi-peshvo-2026', 'Паёми Пешвои миллат ва рисолати созандаи он', 'Паёми Пешвои миллат ва рисолати созандаи он', 'Message of the Leader of the Nation and its creative mission', 'Паёми Пешвои миллат', '2026-08-14T08:00:00.000Z', 'dushanbe_rrp', 'dushanbe');
    ins.run('news', 'dushanbe-andesha-naslho-2026', 'Андешаҳо вобаста ба наслҳои оянда', 'Андешаҳо вобаста ба наслҳои оянда', 'Reflections on future generations', 'Андешаҳо вобаста ба наслҳои оянда', '2026-08-17T08:00:00.000Z', 'dushanbe_rrp', 'dushanbe');
    const h = db.prepare("INSERT INTO hearings (court_ru, court_tj, hearing_date, hearing_time, category_ru, category_tj, parties_ru, parties_tj, room) SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM hearings WHERE court_ru=? AND hearing_date=?)");
    h.run('Суди шаҳри Душанбе', 'Суди шаҳри Душанбе', '2026-09-22', '09:00', 'Маданӣ (кассатсионӣ)', 'Маданӣ (кассатсионӣ)', '—', '—', 'Толори 1', 'Суди шаҳри Душанбе', '2026-09-22');
    h.run('Суди шаҳри Душанбе', 'Суди шаҳри Душанбе', '2026-09-23', '10:00', 'Оилавӣ', 'Оилавӣ', '—', '—', 'Толори 2', 'Суди шаҳри Душанбе', '2026-09-23');
    h.run('Суди ноҳияи Сино', 'Суди ноҳияи Сино', '2026-09-24', '09:30', 'Маданӣ', 'Маданӣ', '—', '—', 'Толори 1', 'Суди ноҳияи Сино', '2026-09-24');
    h.run('Суди ноҳияи Сино', 'Суди ноҳияи Сино', '2026-09-25', '10:00', 'Оилавӣ', 'Оилавӣ', '—', '—', 'Толори 2', 'Суди ноҳияи Сино', '2026-09-25');
    ins.run('announcement', 'sino-hafta-14-09-2026', 'Рӯйхати парвандаҳои дар давоми ҳафта аз 14.09.2026 сол то 18.09.2026 сол таъин кардашуда', 'Рӯйхати парвандаҳои дар давоми ҳафта аз 14.09.2026 сол то 18.09.2026 сол таъин кардашуда', 'Cases scheduled for the week of 14-18 September 2026', 'Рӯйхати ҳафта', '2026-09-13T08:00:00.000Z', 'sino', 'sino');
    ins.run('announcement', 'sino-hafta-07-09-2026', 'Рӯйхати парвандаҳои дар давоми ҳафта аз 07.09.2026 сол то 11.09.2026 сол таъин кардашуда', 'Рӯйхати парвандаҳои дар давоми ҳафта аз 07.09.2026 сол то 11.09.2026 сол таъин кардашуда', 'Cases scheduled for the week of 7-11 September 2026', 'Рӯйхати ҳафта', '2026-09-06T08:00:00.000Z', 'sino', 'sino');
    ins.run('news', 'sino-khovar-maqola-2026', 'Нашри мақолаи судяи суди ноҳияи Сино дар саҳифаи расмии АМИТ «Ховар»', 'Нашри мақолаи судяи суди ноҳияи Сино дар саҳифаи расмии АМИТ «Ховар»', 'Sino court judge article published by Khovar news agency', 'Мақола дар «Ховар»', '2026-09-07T08:00:00.000Z', 'sino', 'sino');
    ins.run('news', 'sino-majlisi-tantanavi-35', 'Баргузории маҷлиси тантанавӣ бахшида ба 35-солагии Истиқлоли давлатӣ дар суди ноҳияи Сино', 'Баргузории маҷлиси тантанавӣ бахшида ба 35-солагии Истиқлоли давлатӣ дар суди ноҳияи Сино', 'Ceremonial meeting for the 35th anniversary of independence at Sino court', 'Маҷлиси тантанавӣ', '2026-09-06T08:00:00.000Z', 'sino', 'sino');
    ins.run('news', 'sino-istiqloliyat-ramzi', 'Истиқлолият рамзи соҳибихтиёрӣ ва пояи устувори давлатдории миллӣ', 'Истиқлолият рамзи соҳибихтиёрӣ ва пояи устувори давлатдории миллӣ', 'Independence as a symbol of sovereignty and national statehood', 'Истиқлолият', '2026-09-06T08:00:00.000Z', 'sino', 'sino');
  };
  seedRegional();
};
seedContentData();

// The public map renders the judicial network from the same reference data in
// src/data/sudTjData.ts, but /admin/courts and /api/stats read the `courts`
// table — which stayed empty, so the admin registry showed nothing while the
// site showed 76 courts. Seed on an empty database only; existing rows
// (including any admin edits) are never overwritten.
const seedCourtsData = () => {
  try {
    const count = (db.prepare('SELECT count(*) AS c FROM courts').get() as any).c;
    if (count > 0) return;
    const rows = RAW_REGIONAL_CLUSTERS.flatMap((cluster) => cluster.courts);
    if (!rows.length) return;
    const hostOf = (value?: string) => {
      const host = String(value || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '').trim();
      return host || null;
    };
    const stmt = db.prepare(`INSERT INTO courts(name_ru,name_tj,name_en,short_name_ru,short_name_tj,short_name_en,region,type,address_ru,address_tj,address_en,phone,email,website,status,active) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`);
    db.transaction(() => {
      for (const court of rows) {
        stmt.run(
          court.nameRu,
          court.nameTj || null,
          court.nameEn || null,
          court.shortNameRu || null,
          court.shortNameTj || null,
          court.shortNameEn || null,
          court.regionId,
          court.type,
          court.addressRu || null,
          court.addressTj || null,
          court.addressEn || null,
          court.phone || null,
          court.email || null,
          hostOf(court.domain || court.url),
          court.status || 'online'
        );
      }
    })();
    console.log(`Seeded ${rows.length} courts from the reference judicial network`);
  } catch (e) {
    console.warn('[courts] seed skipped:', (e as Error).message);
  }
};
seedCourtsData();

// The e-library fell back to the static SHARED_LEGISLATION list on the site
// while the admin shelf stayed empty. Seed the same documents (titles in three
// languages, official source URL) so both surfaces read the same rows. Runs
// only when the shelf is empty; imported or hand-created books are untouched.
const seedShelfBooksData = () => {
  try {
    const count = (db.prepare('SELECT count(*) AS c FROM shelf_books').get() as any).c;
    if (count > 0) return;
    if (!SHARED_LEGISLATION.length) return;
    const kindOf = (title: string) => {
      const s = title.toLowerCase();
      if (s.includes('конституционн')) return 'law';
      if (s.includes('конституци')) return 'constitution';
      if (s.includes('кодекс')) return 'code';
      if (s.includes('закон')) return 'law';
      return 'document';
    };
    const themeByKind: Record<string, number> = { constitution: 0, code: 2, law: 1, document: 3 };
    const stmt = db.prepare('INSERT INTO shelf_books(title_ru,title_tj,title_en,url,badge,kind,source_url,cover_theme,sort_order,is_visible) VALUES(?,?,?,?,?,?,?,?,?,1)');
    db.transaction(() => {
      SHARED_LEGISLATION.forEach((doc, i) => {
        const kind = kindOf(doc.title.ru);
        stmt.run(
          doc.title.ru,
          doc.title.tj || null,
          doc.title.en || null,
          doc.url,
          'PDF',
          kind,
          doc.url,
          themeByKind[kind] ?? 4,
          i
        );
      });
    })();
    console.log(`Seeded ${SHARED_LEGISLATION.length} documents into the e-library`);
  } catch (e) {
    console.warn('[library] seed skipped:', (e as Error).message);
  }
};
seedShelfBooksData();

import multer from 'multer';
// M5: multer ≥2.2 no longer sniffs magic bytes (stream-file-type removed);
// file-type ≥21.3.1 (patched) restores server-side content detection.
import { fileTypeFromBuffer } from 'file-type';

const uploadDir = path.join(dataDir, 'uploads'); try { fs.mkdirSync(uploadDir, { recursive: true }); } catch { /* virtual FS on Workers */ }
// Imported photographs live in month folders (data/uploads/2026-11/…), but the
// media table used to store only the basename. The admin Media Library and the
// public cover fields build `/uploads/<filename>`, so a bare basename 404s for
// every imported file while the site gallery (which stores the full path) keeps
// working. Normalize once at boot: store the path relative to uploads/ for rows
// whose file lives in a subfolder. Idempotent — rows with a folder or a file at
// the uploads root are left untouched.
const normalizeMediaPaths = () => {
  try {
    const rows = db.prepare('SELECT id, filename FROM media').all() as Array<{ id: number; filename: string }>;
    const dirs = fs.readdirSync(uploadDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    if (!dirs.length) return;
    const update = db.prepare('UPDATE media SET filename=? WHERE id=?');
    let moved = 0;
    for (const row of rows) {
      const name = String(row.filename || '');
      if (!name || name.includes('/') || name.includes('\\')) continue;
      if (fs.existsSync(path.join(uploadDir, name))) continue;
      for (const dir of dirs) {
        if (fs.existsSync(path.join(uploadDir, dir, name))) {
          update.run(`${dir}/${name}`, row.id);
          moved++;
          break;
        }
      }
    }
    if (moved) console.log(`[media] normalized ${moved} file path(s) into their upload folders`);
  } catch (e) {
    console.warn('[media] path normalization skipped:', (e as Error).message);
  }
};
normalizeMediaPaths();
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});
// Library files (scanned codes can be heavy): 100 MB cap.
const libraryUpload = multer({
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
});
// Multer errors (e.g. LIMIT_FILE_SIZE) → clean JSON instead of HTML stack pages.
const multerErrors = (err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err && typeof err.code === 'string' && err.code.startsWith('LIMIT_')) {
    return res.status(413).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 100 MB)' : 'Upload rejected' });
  }
  next(err);
};

if (process.env.CMS_SEED_ADMIN_EMAIL && process.env.CMS_SEED_ADMIN_PASSWORD && !db.prepare('SELECT id FROM users WHERE email=?').get(process.env.CMS_SEED_ADMIN_EMAIL)) {
  db.prepare('INSERT INTO users(email,password_hash,name,role) VALUES(?,?,?,?)').run(process.env.CMS_SEED_ADMIN_EMAIL, bcrypt.hashSync(process.env.CMS_SEED_ADMIN_PASSWORD, 12), 'System Administrator', 'super_admin');
}
const CMS_ORIGINS = process.env.NODE_ENV === 'production'
  ? [process.env.CMS_ORIGIN || 'https://sud.tj', 'https://sud.tj', 'https://www.sud.tj'].filter((v, i, a) => a.indexOf(v) === i)
  : [process.env.CMS_ORIGIN || 'http://127.0.0.1:5173', 'http://localhost:5173', 'http://127.0.0.1:5173'];
const app = express();
// M4: opt-in trust proxy. Set TRUST_PROXY when running behind nginx/a load
// balancer (number of hops e.g. "1", or "loopback"/"uniquelocal"/IP list)
// so req.ip, rate limits and audit logs see the real client instead of the
// proxy's address. Default is OFF: enabling it without a real proxy in
// front would let clients spoof X-Forwarded-For and bypass rate limits.
const trustProxyCfg = (process.env.TRUST_PROXY ?? '').trim();
if (trustProxyCfg && !/^(0|false|off|no)$/i.test(trustProxyCfg)) {
  app.set('trust proxy', /^\d+$/.test(trustProxyCfg) ? Number(trustProxyCfg) : trustProxyCfg);
}
app.use(cors({ origin: CMS_ORIGINS, credentials: true })); app.use(express.json({ limit: '8mb' }));
// Sync epoch: incremented on every admin write. Public pages poll /api/sync
// to detect changes and refetch admin-managed data.
const incSyncEpoch = () => {
  try {
    const row = db.prepare("SELECT value FROM meta WHERE key='sync_epoch'").get() as any;
    const current = row ? Number(row.value) : 0;
    db.prepare("INSERT OR REPLACE INTO meta(key, value) VALUES('sync_epoch', ?)").run(String(current + 1));
  } catch {}
};
// SEC-05: cookie transport helpers (no extra deps).
const parseCookies = (req: express.Request): Record<string, string> => {
  const out: Record<string, string> = {};
  const h = req.headers.cookie;
  if (!h) return out;
  for (const part of h.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
};
const isHttpsReq = (req: express.Request): boolean =>
  req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.CMS_COOKIE_SECURE === '1';
const cookieOpts = (req: express.Request) => ({
  httpOnly: true as const,
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
  sameSite: 'lax' as const,
  secure: isHttpsReq(req),
});
// CSRF: cookie-authenticated mutations must come from an allowed origin.
// Bearer-authed requests carry a custom header (never sent by plain HTML forms)
// and SameSite=Lax already blocks cross-site cookie POSTs; missing Origin
// (curl/scripts) is allowed, explicit mismatch is denied.
const csrfCheck = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) return next();
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) return next();
  if (!parseCookies(req)['cms_token']) return next();
  const origin = String(req.headers.origin || req.headers.referer || '');
  if (!origin) {
    // In production, a cookie-authenticated mutation with no Origin/Referer is
    // rejected (CSRF protection). In development, allow (curl/scripts).
    if (process.env.NODE_ENV === 'production') return res.status(403).json({ error: 'Forbidden' });
    return next();
  }
  let host = '';
  try { host = new URL(origin).hostname.toLowerCase(); } catch { return res.status(403).json({ error: 'Forbidden' }); }
  const allowed = new Set<string>(process.env.NODE_ENV === 'production'
    ? ['sud.tj', 'www.sud.tj']
    : ['localhost', '127.0.0.1', 'sud.tj', 'www.sud.tj']);
  try { allowed.add(new URL(CMS_ORIGINS[0]).hostname.toLowerCase()); } catch {}
  const reqHost = String(req.headers.host || '').split(':')[0].toLowerCase();
  if (host === reqHost || allowed.has(host)) return next();
  return res.status(403).json({ error: 'Forbidden' });
};
app.use(csrfCheck);
// Baseline secure headers (no external deps).
// SEC-03/SEC-06: Content-Security-Policy ENFORCED (was Report-Only; the allowlist
// below served clean during the report-only window with no app breakage).
// Allows: self, Google Fonts, inline styles (Tailwind/inline-style heavy app —
// justified), data:/blob: images (PDF page renders), same-origin API + Vite HMR
// ws, pdf.js workers. No object-src; framing limited to self (mirrors X-Frame-Options).
// SEC-07: HSTS is opt-in via CMS_HSTS=1 — enable ONLY behind verified production TLS.
const CSP_POLICY =
  "default-src 'self'; " +
  "script-src 'self'; " +
  // The app's fonts are self-hosted via @fontsource, but the standalone
  // leon-vasari archive page still loads Google Fonts, so those two font
  // hosts stay. The useful-site favicons ship in /site-icons (audit 16 P2),
  // so img-src no longer needs www.google.com / *.gstatic.com.
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
  // sud.tj serves the photographs of the official publications that were
  // imported into the news section; the gallery links point at that origin.
  "img-src 'self' data: blob: https://images.unsplash.com https://sud.tj; " +
  "font-src 'self' https://fonts.gstatic.com data:; " +
  "connect-src 'self' ws: wss:; " +
  "media-src 'self' blob: data: https://sud.tj; " +
  "worker-src 'self' blob:; " +
  "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  // SEC-06: enforce in production only. Vite dev injects an inline preamble
  // (/@react-refresh) that `script-src 'self'` would block, killing hydration
  // and JS-injected CSS on the :8787 dev SSR path — so dev stays Report-Only.
  // Override: CMS_CSP_MODE=enforce|report-only|off.
  const prod = process.env.NODE_ENV === 'production';
  const mode = process.env.CMS_CSP_MODE || (prod ? 'enforce' : 'report-only');
  if (mode === 'enforce') res.setHeader('Content-Security-Policy', CSP_POLICY);
  else if (mode === 'report-only') res.setHeader('Content-Security-Policy-Report-Only', CSP_POLICY);
  if (process.env.CMS_HSTS === '1') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});
app.use('/uploads', isWorkerRuntime()
  ? serveStoredFiles('/uploads', 'uploads')
  : express.static(uploadDir, { setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff') }));
// The static deployment (Cloudflare Pages) only proxies /api/* to this origin,
// so the archive images are served through the API as well. The file name is
// restricted to a safe pattern - no path traversal, no directory listing.
app.get('/api/portraits/:file', (req, res) => {
  const name = String(req.params.file || '');
  if (!/^[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp|gif)$/.test(name)) {
    return res.status(400).json({ error: 'Bad file name' });
  }
  const file = `uploads/portraits/${name}`;
  const stored = readStoredFile(file);
  if (!stored) return res.status(404).json({ error: 'Not found' });
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=2592000');
  res.type(path.extname(name));
  return res.end(stored);
});
// ARCH-01: extracted routers (system: health/sync/stats/sitemap; search: global search)
// aiRouter is mounted AFTER the auth middleware is defined (see H2 guard below).
app.use(systemRouter);
app.use('/api/search', searchRouter);
app.use('/api/heroes', heroesRouter);
// One-off migration endpoint: moves the laptop's SQLite rows and uploads into
// the Durable Object. Only mounted on Workers and only with a token set.
if (isWorkerRuntime()) app.use('/api/admin/import', createImportRouter(db as any));

type Auth = express.Request & { user?: { id:number; role:string } };
const auth = (req:Auth,res:express.Response,next:express.NextFunction) => {
  // SEC-05: httpOnly cookie first, Bearer fallback (scripts/transition).
  const bearer = req.headers.authorization?.replace('Bearer ','');
  const token = bearer || parseCookies(req)['cms_token'] || '';
  (req as any).cookieAuth = !bearer && !!parseCookies(req)['cms_token'];
  try {
    const payload = jwt.verify(token || '', secret, { algorithms: ['HS256'] }) as any;
    req.user = payload;
    const row = db.prepare('SELECT id, role, site_id, token_version FROM users WHERE id=? AND disabled=0').get(payload.id) as any;
    if (!row) return res.status(401).json({ error:'Unauthorized' });
    // Token revocation: compare tv claim (default 0 for legacy tokens).
    const tokenTv = typeof payload.tv === 'number' ? payload.tv : 0;
    const dbTv = typeof row.token_version === 'number' ? row.token_version : 0;
    if (tokenTv !== dbTv) return res.status(401).json({ error:'Unauthorized' });
    (req as any).scoped = { id: row.id, role: row.role, site_id: row.site_id || null };
    next();
  } catch { res.status(401).json({ error:'Unauthorized' }); }
};
// Site scope of the current admin user: null = full access (super_admin or portal-wide),
// object = restricted to one court site, 'DENIED' = unknown site.
const scopeOf = (req:Auth): Scope | null | 'DENIED' => {
  const s = (req as any).scoped as { role:string; site_id:string|null } | undefined;
  if (!s || s.role === 'super_admin' || s.site_id == null) return null;
  const c = COURT_SCOPES[s.site_id];
  return c ? { site: s.site_id, region: c.region, courtName: c.courtName, court: c.court } : 'DENIED';
};
// A row belongs to a scoped site when its court scope matches; legacy rows
// without a court scope still match by their region scope.
const scopeMatches = (sc: Scope, row: { court?: string | null; region?: string | null }): boolean =>
  row.court ? row.court === sc.court : row.region === sc.region;
// Blocks site-scoped users from portal-wide admin endpoints.
const denyScoped = (req:Auth,res:express.Response): boolean => {
  const s = (req as any).scoped as { role:string; site_id:string|null } | undefined;
  if (s && s.role !== 'super_admin' && s.site_id != null) { res.status(403).json({ error:'Forbidden' }); return true; }
  return false;
};
const requireSuper = (req:Auth,res:express.Response,next:express.NextFunction) => {
  const s = (req as any).scoped as { role:string } | undefined;
  if (!s || s.role !== 'super_admin') return res.status(403).json({ error:'Forbidden' });
  next();
};
// H2: /api/ai/index-knowledge mutates the RAG knowledge base (knowledge_sources/
// knowledge_chunks + one embedding call per chunk). It is an admin tool: require
// a session and ai.manage (super_admin/admin). /api/ai/chat stays public (rate-limited).
app.use('/api/ai/index-knowledge', auth, requirePerm('ai.manage'));
app.use('/api/ai', aiRouter);
const audit = (userId:number|undefined, action:string, type:string, id?:number) => { incSyncEpoch(); return db.prepare('INSERT INTO audit_log(user_id,action,object_type,object_id) VALUES(?,?,?,?)').run(userId || null, action, type, id || null) };;
// Login brute-force guard (SEC-02): shared sliding-window limiter, 10 req / 15 min / IP.
app.post('/api/admin/auth/login', loginLimiter(), (req,res) => { const parsed=z.object({email:z.string().email(),password:z.string().min(8)}).safeParse(req.body); if(!parsed.success)return res.status(400).json({error:'Invalid credentials'}); const user=db.prepare('SELECT * FROM users WHERE email=? AND disabled=0').get(parsed.data.email) as any; // Timing-safe: dummy compare for nonexistent users
  const DUMMY_HASH = '$2b$12$WOOe7lsqQ3YbNWbrNyfzru/6BRQXihxwn7ynbLyac1e.K5d6bo4gO';
  // Account lockout check (task 1)
  if (user) {
    const fails = (db.prepare("SELECT count(*) as c FROM login_attempts WHERE email=? AND created_at >= datetime('now', '-15 minutes')").get(parsed.data.email) as any)?.c || 0;
    if (fails >= 5) {
      db.prepare("INSERT INTO audit_log(action,object_type,object_title,ip_address) VALUES(?,?,?,?)").run('login_locked','auth',parsed.data.email,req.ip ?? null);
      return res.status(401).json({error:'Invalid credentials'});
    }
  }
  const hashToCheck = user ? user.password_hash : DUMMY_HASH;
  const ok = bcrypt.compareSync(parsed.data.password, hashToCheck);
  if(!user || !ok) {
    if (user) db.prepare('INSERT INTO login_attempts(email, ip_address) VALUES(?,?)').run(parsed.data.email, req.ip ?? null);
    db.prepare("INSERT INTO audit_log(action,object_type,object_title,ip_address) VALUES(?,?,?,?)").run('login_failed','auth',parsed.data.email,req.ip ?? null);
    return res.status(401).json({error:'Invalid credentials'});
  }
  // success: reset counter
  db.prepare('DELETE FROM login_attempts WHERE email=?').run(parsed.data.email);
  const token=jwt.sign({id:user.id,role:user.role,site_id:user.site_id || null, tv: user.token_version || 0},secret,{expiresIn:'8h',algorithm:'HS256'});
  audit(user.id,'login','user',user.id);
  res.cookie('cms_token', token, cookieOpts(req));
  res.json({token,user:{id:user.id,name:user.name,role:user.role,site_id:user.site_id || null}});
});
app.post('/api/admin/auth/logout', auth, (req:Auth,res) => { const uid=(req as any).scoped.id; db.prepare('UPDATE users SET token_version = token_version + 1 WHERE id=?').run(uid); audit(uid,'logout','user',uid); res.clearCookie('cms_token', { path: '/', httpOnly: true, sameSite: 'lax', secure: isHttpsReq(req) }); res.status(204).end(); });
app.get('/api/admin/auth/me', auth, (req:Auth,res) => { const s=(req as any).scoped; const row=db.prepare('SELECT id,email,name,role,site_id FROM users WHERE id=?').get(s.id) as any; if(!row) return res.status(401).json({error:'Unauthorized'}); res.json({ ...row, permissions: permissionsFor(row.role) }); });
// User management (super_admin only) — includes per-site access (site_id)
app.get('/api/admin/users', auth, requirePerm('users.manage'), (_req,res) => res.json(db.prepare('SELECT id,email,name,role,site_id,disabled,created_at FROM users ORDER BY created_at DESC').all()));
app.post('/api/admin/users', auth, requirePerm('users.manage'), (req:Auth,res) => {
  const p=z.object({email:z.string().email(),password:z.string().min(12),name:z.string().min(2).max(160),role:z.enum(['super_admin','admin','editor','reviewer']).default('editor'),site_id:z.string().max(64).nullable().optional(),disabled:z.union([z.literal(0),z.literal(1)]).optional()}).safeParse(req.body);
  if(!p.success)return res.status(400).json({error:'Invalid user', details:p.error});
  const x=p.data;
  // Password policy (task 3)
  if (x.password.toLowerCase() === x.email.toLowerCase()) return res.status(400).json({error:'Password must not equal email'});
  const COMMON = ['password','12345678','qwerty123','password123','admin123','letmein','welcome123','123456789','qwerty','abc12345','password1','changeme','iloveyou','monkey123','dragon123','master123','login123','passw0rd','p@ssw0rd','1q2w3e4r'];
  if (COMMON.includes(x.password.toLowerCase())) return res.status(400).json({error:'Password is too common'});
  try {
    const result=db.prepare('INSERT INTO users(email,password_hash,name,role,site_id,disabled) VALUES(?,?,?,?,?,?)').run(x.email, bcrypt.hashSync(x.password,12), x.name, x.role, x.site_id || null, x.disabled ?? 0);
    audit((req as any).scoped.id,'create','user',Number(result.lastInsertRowid));
    res.status(201).json({id:result.lastInsertRowid});
  } catch { res.status(409).json({error:'Email already exists'}); }
});
app.patch('/api/admin/users/:id', auth, requirePerm('users.manage'), (req:Auth,res) => {
  const p=z.object({name:z.string().min(2).max(160).optional(),role:z.enum(['super_admin','admin','editor','reviewer']).optional(),site_id:z.string().max(64).nullable().optional(),disabled:z.union([z.literal(0),z.literal(1)]).optional(),password:z.string().min(12).optional()}).safeParse(req.body);
  if(!p.success)return res.status(400).json({error:'Invalid user', details:p.error});
  const x=p.data;
  // Password policy (task 3): min 12, not equal to email, not common.
  if (x.password) {
    const emailRow = db.prepare('SELECT email FROM users WHERE id=?').get(req.params.id) as any;
    const email = emailRow?.email || '';
    if (x.password.toLowerCase() === email.toLowerCase()) return res.status(400).json({error:'Password must not equal email'});
    const COMMON = ['password','12345678','qwerty123','password123','admin123','letmein','welcome123','123456789','qwerty','abc12345','password1','changeme','iloveyou','monkey123','dragon123','master123','login123','passw0rd','p@ssw0rd','1q2w3e4r'];
    if (COMMON.includes(x.password.toLowerCase())) return res.status(400).json({error:'Password is too common'});
  }
  const sets:string[]=[]; const vals:any[]=[];
  let bumpToken = false;
  if(x.name!==undefined){sets.push('name=?');vals.push(x.name);}
  if(x.role!==undefined){sets.push('role=?');vals.push(x.role); bumpToken=true;}
  if(x.site_id!==undefined){sets.push('site_id=?');vals.push(x.site_id);}
  if(x.disabled!==undefined){sets.push('disabled=?');vals.push(x.disabled); if(x.disabled===1) bumpToken=true;}
  if(x.password!==undefined){sets.push('password_hash=?');vals.push(bcrypt.hashSync(x.password,12)); bumpToken=true;}
  if(sets.length===0)return res.status(400).json({error:'Nothing to update'});
  if (bumpToken) sets.push('token_version = token_version + 1');
  vals.push(req.params.id);
  db.prepare(`UPDATE users SET ${sets.join(',')} WHERE id=?`).run(...vals);
  audit((req as any).scoped.id,'update','user',Number(req.params.id));
  res.sendStatus(204);
});

// Media endpoints (multer 2.x: file arrives as a stream + sniffed mime)
const ALLOWED_UPLOAD_MIME = /^(image\/(png|jpeg|webp|gif)|application\/pdf|video\/(mp4|webm)|audio\/(mpeg|mp4))$/;
const ALLOWED_UPLOAD_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.pdf', '.mp4', '.webm', '.mp3'];
app.post('/api/admin/media', auth, requirePerm('media.manage'), upload.single('file'), async (req:Auth, res) => {
  if (denyScoped(req,res)) return;
  const f = (req as any).file;
  if (!f || !Buffer.isBuffer(f.buffer)) return res.status(400).json({ error: 'No file uploaded' });
  try {
    const buf = f.buffer;
    const sniff = await fileTypeFromBuffer(buf);
    const detected = sniff ? String(sniff.mime) : '';
    const origName = String(f.originalname || 'file');
    const ext = String((sniff ? '.' + sniff.ext : path.extname(origName)) || '').toLowerCase();
    if (!ALLOWED_UPLOAD_MIME.test(detected) || !ALLOWED_UPLOAD_EXT.includes(ext)) {
      return res.status(415).json({ error: 'Unsupported file type' });
    }
    const stem = (path.basename(origName, ext).replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-100) || 'file');
    const filename = `${Date.now()}-${stem}${ext}`;
    saveStoredFile(`uploads/${filename}`, buf, detected);
    const result = db.prepare('INSERT INTO media (filename, original_name, mime_type, size, uploaded_by) VALUES (?, ?, ?, ?, ?)').run(filename, origName, detected, buf.length, req.user!.id);
    audit(req.user!.id, 'upload', 'media', Number(result.lastInsertRowid));
    res.status(201).json({ id: result.lastInsertRowid, filename, url: `/uploads/${filename}` });
  } catch (e:any) {
    if (!res.headersSent) res.status(400).json({ error: 'Upload failed' });
  }
});
app.get('/api/admin/media', auth, (req:Auth, res) => { if (denyScoped(req,res)) return; const rows = db.prepare('SELECT * FROM media ORDER BY created_at DESC').all() as any[]; res.json(rows.map((r) => ({ ...r, url: '/uploads/' + String(r.filename || '').replace(/\\/g, '/') }))); });

// Site sync epoch: bumped on every admin mutation so open site tabs
// (main portal + court sites) can pull fresh data within seconds.
let SYNC_EPOCH = Date.now();
const bumpSync = () => { SYNC_EPOCH = Date.now(); };
export const getSyncEpoch = () => SYNC_EPOCH;
app.use('/api/admin', (req, _res, next) => {
  if (req.path.includes('/auth/')) return next();
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  bumpSync();
  next();
});


// Content
// v2.33.0: provenance columns (source_url / original_date / keywords / seo /
// gallery) travel with every item so an editor can trace a publication back
// to the official site it was taken from.
const CONTENT_PUBLIC_COLUMNS = `c.id,c.slug,c.title_ru,c.title_tj,c.title_en,c.excerpt_ru,c.excerpt_tj,c.excerpt_en,c.body_ru,c.body_tj,c.body_en,c.published_at,c.updated_at,c.region,c.court,c.source_url,c.source_name,c.original_date,c.keywords,c.seo_title,c.seo_description,c.gallery, m.filename as cover_image`;
app.get('/api/news', cache(60), (req,res) => {
  // ?court=<siteId> is a strict per-court scope (court sites); ?region= is
  // the legacy portal filter.
  const court = String(req.query.court || '');
  if (court) return res.json(db.prepare(`SELECT ${CONTENT_PUBLIC_COLUMNS} FROM content c LEFT JOIN media m ON c.cover_image_id = m.id WHERE c.type='news' AND c.status='published' AND c.deleted_at IS NULL AND c.court=? ORDER BY c.published_at DESC`).all(court));
  const region = String(req.query.region || 'all');
  if (region === 'all') return res.json(db.prepare(`SELECT ${CONTENT_PUBLIC_COLUMNS} FROM content c LEFT JOIN media m ON c.cover_image_id = m.id WHERE c.type='news' AND c.status='published' AND c.deleted_at IS NULL ORDER BY c.published_at DESC`).all());
  return res.json(db.prepare(`SELECT ${CONTENT_PUBLIC_COLUMNS} FROM content c LEFT JOIN media m ON c.cover_image_id = m.id WHERE c.type='news' AND c.status='published' AND c.deleted_at IS NULL AND c.region=? ORDER BY c.published_at DESC`).all(region));
});
const contentList = (type: string) => db.prepare(`SELECT ${CONTENT_PUBLIC_COLUMNS}, c.expires_at FROM content c LEFT JOIN media m ON c.cover_image_id = m.id WHERE c.type=? AND c.status='published' AND c.deleted_at IS NULL ORDER BY c.published_at DESC`).all(type);
app.get('/api/announcements', cache(60), (req,res) => {
  const court = String(req.query.court || '');
  if (court) return res.json(db.prepare(`SELECT ${CONTENT_PUBLIC_COLUMNS}, c.expires_at FROM content c LEFT JOIN media m ON c.cover_image_id = m.id WHERE c.type='announcement' AND c.status='published' AND c.deleted_at IS NULL AND c.court=? ORDER BY c.published_at DESC`).all(court));
  const region = String(req.query.region || 'all');
  if (region === 'all') return res.json(contentList('announcement'));
  return res.json(db.prepare(`SELECT ${CONTENT_PUBLIC_COLUMNS}, c.expires_at FROM content c LEFT JOIN media m ON c.cover_image_id = m.id WHERE c.type='announcement' AND c.status='published' AND c.deleted_at IS NULL AND c.region=? ORDER BY c.published_at DESC`).all(region));
});
app.get('/api/vacancies', cache(60), (_req,res) => res.json(contentList('vacancy')));
app.get('/api/journal', cache(60), (_req,res) => res.json(contentList('journal')));
app.get('/api/content/:type/:slug', cache(60), (req,res) => {
  const allowed = ['news','announcement','vacancy','journal','page','act'];
  if (!allowed.includes(req.params.type)) return res.status(404).json({ error:'Not found' });
  const row = db.prepare(`SELECT ${CONTENT_PUBLIC_COLUMNS} FROM content c LEFT JOIN media m ON c.cover_image_id = m.id WHERE c.type=? AND c.slug=? AND c.status='published' AND c.deleted_at IS NULL`).get(req.params.type, req.params.slug);
  if (!row) return res.status(404).json({ error:'Not found' });
  res.json(row);
});
// Related items for a publication: same category/region first, then the most
// recent ones of the same type.
app.get('/api/content/:type/:slug/related', cache(60), (req,res) => {
  const allowed = ['news','announcement','vacancy','journal'];
  if (!allowed.includes(req.params.type)) return res.status(404).json({ error:'Not found' });
  const row = db.prepare('SELECT id,region FROM content WHERE type=? AND slug=? AND status=\'published\' AND deleted_at IS NULL').get(req.params.type, req.params.slug) as any;
  if (!row) return res.status(404).json({ error:'Not found' });
  const related = db.prepare(`SELECT c.id,c.slug,c.title_ru,c.title_tj,c.title_en,c.excerpt_ru,c.excerpt_tj,c.excerpt_en,c.published_at,c.source_url, m.filename as cover_image
    FROM content c LEFT JOIN media m ON c.cover_image_id = m.id
    WHERE c.type=? AND c.status='published' AND c.deleted_at IS NULL AND c.id<>?
      AND COALESCE(c.region,'')=COALESCE(?,'')
    ORDER BY c.published_at DESC LIMIT 6`).all(req.params.type, row.id, (row as any).region) as any[];
  const fill = related.length >= 3 ? related : db.prepare(`SELECT c.id,c.slug,c.title_ru,c.title_tj,c.title_en,c.excerpt_ru,c.excerpt_tj,c.excerpt_en,c.published_at,c.source_url, m.filename as cover_image
    FROM content c LEFT JOIN media m ON c.cover_image_id = m.id
    WHERE c.type=? AND c.status='published' AND c.deleted_at IS NULL AND c.id<>?
    ORDER BY c.published_at DESC LIMIT 6`).all(req.params.type, row.id) as any[];
  res.json(related.length >= 3 ? related : fill);
});

app.post('/api/questionnaire', questionnaireLimiter(), (req,res) => { const p=z.object({name:z.string().min(2).max(120),phone:z.string().max(40).optional(),topic:z.string().max(120).optional(),rating:z.number().int().min(1).max(5).optional(),message:z.string().max(2000).optional()}).safeParse(req.body); if(!p.success)return res.status(400).json({error:'Invalid questionnaire'}); const row=db.prepare('INSERT INTO questionnaire_responses(name,phone,topic,rating,message) VALUES(?,?,?,?,?)').run(p.data.name,p.data.phone||null,p.data.topic||null,p.data.rating??null,p.data.message||null); res.status(201).json({id:row.lastInsertRowid,status:'received'}); });
app.post('/api/appeals', appealsLimiter(), (req,res) => { const p=z.object({fullName:z.string().min(2).max(160),phone:z.string().min(5).max(40),email:z.string().email().optional().or(z.literal('')),subject:z.string().max(200).optional(),message:z.string().min(10).max(5000)}).safeParse(req.body); if(!p.success)return res.status(400).json({error:'Invalid appeal'}); const row=db.prepare('INSERT INTO appeals(full_name,phone,email,subject,message) VALUES(?,?,?,?,?)').run(p.data.fullName,p.data.phone,p.data.email || null,p.data.subject || null,p.data.message); res.status(201).json({id:row.lastInsertRowid,status:'new'}); });

// Organisations (an international programme, an NGO, a university or a company)
// offer the court equipment, digitalisation, training or expertise. The offer is
// structured — spheres and formats are closed enums — because the court routes
// it by sphere, and free text would make that impossible to filter.
const COOPERATION_SPHERE_IDS = ['technical','innovation','training','expertise','research','publications','other'] as const;
const COOPERATION_FORMAT_IDS = ['equipment','software','experts','training','grant','proBono','other'] as const;
app.post('/api/cooperation', cooperationLimiter(), (req,res) => {
  const p = z.object({
    organization: z.string().trim().min(2).max(200),
    orgType: z.enum(['international','ngo','university','business','state','other']),
    country: z.string().trim().max(120).optional().or(z.literal('')),
    website: z.string().trim().max(200).optional().or(z.literal('')),
    contactName: z.string().trim().min(2).max(160),
    position: z.string().trim().max(120).optional().or(z.literal('')),
    email: z.string().trim().email().max(200),
    phone: z.string().trim().min(5).max(40),
    spheres: z.array(z.enum(COOPERATION_SPHERE_IDS)).min(1).max(7),
    formats: z.array(z.enum(COOPERATION_FORMAT_IDS)).max(7).optional(),
    message: z.string().trim().min(10).max(5000),
  }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid cooperation offer' });
  const d = p.data;
  const row = db.prepare('INSERT INTO cooperation_offers(organization,org_type,country,website,contact_name,position,email,phone,spheres,formats,message) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
    .run(d.organization, d.orgType, d.country || null, d.website || null, d.contactName, d.position || null, d.email, d.phone, d.spheres.join(','), (d.formats || []).join(','), d.message);
  res.status(201).json({ id: row.lastInsertRowid, status: 'new' });
});
// P1 (audit §13): a real subscription endpoint behind a limiter. Consent is a
// literal true, not a default, and an address can be re-activated after an
// explicit unsubscribe. 409 keeps repeat submissions idempotent for the UI.
app.post('/api/subscribe', subscribeLimiter(), (req,res) => {
  const p = z.object({
    email: z.string().trim().email().max(200),
    consent: z.literal(true),
    language: z.enum(['tj','ru','en']).optional(),
  }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid subscription' });
  const email = p.data.email.toLowerCase();
  const existing = db.prepare('SELECT id,status FROM subscribers WHERE email=?').get(email) as any;
  if (existing) {
    if (existing.status === 'unsubscribed') {
      db.prepare("UPDATE subscribers SET status='active', updated_at=CURRENT_TIMESTAMP WHERE id=?").run(existing.id);
      return res.status(201).json({ status: 'subscribed' });
    }
    return res.status(409).json({ error: 'Already subscribed' });
  }
  db.prepare('INSERT INTO subscribers(email,language) VALUES(?,?)').run(email, p.data.language || null);
  res.status(201).json({ status: 'subscribed' });
});
// Editor helpers: auto-translation + magic judicial press composer (admin only)
const getSetting = (key: string, fallback = '1'): string => {
  try {
    const row = db.prepare('SELECT "value" FROM settings WHERE "key"=?').get(key) as any;
    return row ? String(row.value) : fallback;
  } catch { return fallback; }
};
app.get('/api/admin/settings', auth, requirePerm('settings.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const rows = db.prepare('SELECT "key", "value" FROM settings').all() as any[];
  const out: Record<string, string> = {};
  rows.forEach((r) => { out[r.key] = r.value; });
  res.json(out);
});
app.post('/api/admin/settings', auth, requirePerm('settings.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const p = z.object({ key: z.string().min(1).max(64).regex(/^[a-z0-9_]+$/), value: z.string().max(5000) }).safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: 'Invalid setting' });
  db.prepare('INSERT INTO settings("key", "value") VALUES(?, ?) ON CONFLICT("key") DO UPDATE SET "value"=excluded."value"').run(p.data.key, p.data.value);
  audit((req as any).scoped.id, 'update', 'setting', undefined);
  res.json({ ok: true });
});
app.post('/api/editor/translate', auth, editorLimiter(), async (req:Auth,res) => {
  if (getSetting('ai_translate_enabled') === '0') return res.status(403).json({error:'Auto translation disabled'});
  const p=z.object({text:z.string().min(1).max(15000),from:z.string().max(8),to:z.string().max(8)}).safeParse(req.body || {});
  if(!p.success)return res.status(400).json({error:'Invalid request'});
  try { res.json({ text: await translateText(p.data.text, p.data.from, p.data.to) }); }
  catch (e:any) { res.status(502).json({ error:'Translation unavailable', details: String(e?.message || e) }); }
});
app.post('/api/editor/magic', auth, editorLimiter(), async (req:Auth,res) => {
  const p=z.object({mode:z.enum(['generate','improve','formal','shorten','expand','rewrite','official']),text:z.string().min(1).max(8000),lang:z.enum(['tj','ru','en']).optional(),pubType:z.string().max(64).optional(),length:z.enum(['short','medium','full']).optional(),context:z.string().max(2000).optional(),variant:z.number().int().min(0).max(9).optional()}).safeParse(req.body || {});
  if(!p.success)return res.status(400).json({error:'Invalid request'});
  if (denyScoped(req,res)) return;
  if (p.data.mode === 'generate' && getSetting('ai_writer_enabled') === '0') return res.status(403).json({error:'AI Writer disabled'});
  if (p.data.mode !== 'generate' && getSetting('ai_improve_enabled') === '0') return res.status(403).json({error:'AI Improve disabled'});
  const maxLen = Math.min(8000, Math.max(200, parseInt(getSetting('ai_max_length', '2000'), 10) || 2000));
  const clipped = p.data.text.slice(0, maxLen);
  const lang = p.data.lang || detectLang(clipped);
  const opts = { pubType: p.data.pubType, length: p.data.length, context: p.data.context, variant: p.data.variant || 0 };
  const out = p.data.mode === 'generate'
    ? magicGenerate(clipped, lang, opts)
    : magicTransform(clipped, lang, p.data.mode, opts.variant || 0);
  res.json({ ...out, lang });
});
app.get('/api/admin/appeals', auth, requirePerm('appeals.manage'), (req:Auth,res) => { if (denyScoped(req,res)) return; const q = req.query as any; const where:string[]=[]; const vals:any[]=[]; if (q.status) { where.push('status=?'); vals.push(String(q.status)); } const sql = `SELECT * FROM appeals${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 200`; const items = db.prepare(sql).all(...vals); return res.json({ items, total: items.length }); });
app.patch('/api/admin/appeals/:id', auth, requirePerm('appeals.manage'), (req:Auth,res) => { if (denyScoped(req,res)) return; const p=z.object({status:z.enum(['new','in_review','assigned','answered','closed']).optional(),internal_note:z.string().max(5000).nullable().optional(),assigned_to:z.number().int().nullable().optional()}).safeParse(req.body || {}); if(!p.success)return res.status(400).json({error:'Invalid appeal', details: p.error}); const x=p.data; const sets:string[]=[]; const vals:any[]=[]; if(x.status!==undefined){sets.push('status=?');vals.push(x.status);} if(x.internal_note!==undefined){sets.push('internal_note=?');vals.push(x.internal_note);} if(x.assigned_to!==undefined){sets.push('assigned_to=?');vals.push(x.assigned_to);} if(sets.length===0)return res.status(400).json({error:'Nothing to update'}); vals.push(req.params.id); db.prepare(`UPDATE appeals SET ${sets.join(',')} WHERE id=?`).run(...vals); audit(req.user!.id,'update','appeal',Number(req.params.id)); res.sendStatus(204); });
app.get('/api/admin/cooperation', auth, requirePerm('appeals.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const items = db.prepare('SELECT * FROM cooperation_offers ORDER BY created_at DESC LIMIT 200').all();
  return res.json({ items, total: items.length });
});
app.patch('/api/admin/cooperation/:id', auth, requirePerm('appeals.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const p = z.object({
    status: z.enum(['new','in_review','assigned','answered','closed']).optional(),
    internal_note: z.string().max(5000).nullable().optional(),
  }).safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: 'Invalid cooperation offer' });
  const sets: string[] = [];
  const vals: any[] = [];
  if (p.data.status !== undefined) { sets.push('status=?'); vals.push(p.data.status); }
  if (p.data.internal_note !== undefined) { sets.push('internal_note=?'); vals.push(p.data.internal_note); }
  if (sets.length === 0) return res.status(400).json({ error: 'Nothing to update' });
  vals.push(req.params.id);
  db.prepare(`UPDATE cooperation_offers SET ${sets.join(',')} WHERE id=?`).run(...vals);
  audit(req.user!.id, 'update', 'cooperation', Number(req.params.id));
  res.sendStatus(204);
});
  app.get('/api/admin/dashboard', auth, (req:Auth,res) => { if (denyScoped(req,res)) return; return res.json({ news:db.prepare("SELECT count(*) count FROM content WHERE type='news' AND deleted_at IS NULL").get(), pending:db.prepare("SELECT count(*) count FROM content WHERE status='pending_review'").get(), appeals:db.prepare("SELECT count(*) count FROM appeals WHERE status='new'").get(), activity:(hasPerm(roleOf(req),'users.manage') ? db.prepare('SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 8').all() : []) }); });
  app.get('/api/admin/audit', auth, requirePerm('users.manage'), (req:Auth,res) => {
    if (denyScoped(req,res)) return;
    const items = db.prepare('SELECT a.*,u.name as user_name FROM audit_log a LEFT JOIN users u ON a.user_id=u.id ORDER BY a.created_at DESC LIMIT 200').all();
    return res.json({ items, total: items.length });
  });
app.get('/api/admin/content', auth, (req:Auth,res) => {
  const sc = scopeOf(req);
  if (sc === 'DENIED') return res.status(403).json({error:'Forbidden'});
  const q = req.query as any;
  const where: string[] = ['deleted_at IS NULL'];
  const vals: any[] = [];
  if (sc) { where.push('(court=? OR (court IS NULL AND region=?))'); vals.push(sc.court, sc.region); }
  else if (q.court) { where.push('court=?'); vals.push(String(q.court)); }
  else if (q.region) { where.push('region=?'); vals.push(String(q.region)); }
  if (q.type) { where.push('type=?'); vals.push(String(q.type)); }
  let status = String(q.status || '');
  if (status === 'pending') status = 'pending_review';
  if (status) { where.push('status=?'); vals.push(status); }
  if (q.search) { where.push(containsClause(['title_ru', 'title_tj', 'title_en', 'slug'])); vals.push(...containsValues(4, String(q.search))); }
  const sql = `SELECT * FROM content WHERE ${where.join(' AND ')} ORDER BY updated_at DESC`;
  const items = db.prepare(sql).all(...vals);
  return res.json({ items, total: items.length });
});
app.get('/api/admin/content/:id', auth, (req:Auth,res) => {
  const row = db.prepare('SELECT * FROM content WHERE id=? AND deleted_at IS NULL').get(req.params.id) as any;
  if (!row) return res.status(404).json({error:'Not found'});
  const sc = scopeOf(req);
  if (sc === 'DENIED') return res.status(403).json({error:'Forbidden'});
  if (sc && !scopeMatches(sc, row)) return res.status(403).json({error:'Forbidden'});
  return res.json(row);
});
const contentStatus = z.enum(['draft','pending','pending_review','approved','rejected','published','archived','scheduled']);
const normStatus = (s: string) => (s === 'pending' ? 'pending_review' : s);
// Normalize any parseable datetime to UTC ISO so lexicographic comparisons in SQLite stay correct
const normDateTime = (v: any) => {
  if (v == null || v === '') return null;
  const d = new Date(String(v));
  return isNaN(d.getTime()) ? String(v) : d.toISOString();
};
app.post('/api/admin/content', auth, requirePerm('content.create'), (req:Auth,res) => { const b = req.body || {}; const p=z.object({type:z.enum(['news','page','act','announcement','vacancy','journal']),slug:z.string().regex(/^[a-z0-9-]+$/),titleRu:z.string().min(2).optional(),title_ru:z.string().min(2).optional(),titleTj:z.string().optional(),title_tj:z.string().optional(),titleEn:z.string().optional(),title_en:z.string().optional(),bodyRu:z.string().optional(),body_ru:z.string().optional(),bodyTj:z.string().optional(),body_tj:z.string().optional(),bodyEn:z.string().optional(),body_en:z.string().optional(),excerptRu:z.string().optional(),excerpt_ru:z.string().optional(),excerptTj:z.string().optional(),excerpt_tj:z.string().optional(),excerptEn:z.string().optional(),excerpt_en:z.string().optional(),region:z.string().max(64).optional(),court:z.string().max(64).optional(),sourceUrl:z.string().max(500).optional(),source_url:z.string().max(500).optional(),sourceName:z.string().max(160).optional(),source_name:z.string().max(160).optional(),originalDate:z.string().max(32).optional(),original_date:z.string().max(32).optional(),keywords:z.string().max(500).optional(),seoTitle:z.string().max(300).optional(),seo_title:z.string().max(300).optional(),seoDescription:z.string().max(600).optional(),seo_description:z.string().max(600).optional(),gallery:z.string().max(4000).optional(),ai_meta:z.record(z.string(),z.any()).optional(),status:contentStatus.default('draft'), published_at:z.string().optional(), scheduled_at:z.string().optional()}).safeParse(b); if(!p.success)return res.status(400).json({error:'Invalid content', details: p.error}); const sc = scopeOf(req); if(sc === 'DENIED')return res.status(403).json({error:'Forbidden'}); const x=p.data as any; const pick = (...ks:string[]) => { for (const k of ks) { if (x[k] != null && x[k] !== '') return x[k]; } return null; };
  const titleRu = pick('titleRu','title_ru'); if(!titleRu || titleRu.length < 2)return res.status(400).json({error:'Invalid content'});
  const status = normStatus(x.status || 'draft');
  // CMS-01: direct publication/approval on create requires the matching permission.
  const role = (req as any).scoped?.role;
  if ((status==='published' || status==='scheduled') && !hasPerm(role,'content.publish')) return res.status(403).json({error:'Forbidden: publication requires publish permission'});
  if ((status==='approved' || status==='archived') && !hasPerm(role,'content.approve')) return res.status(403).json({error:'Forbidden: approval requires approve permission'});
  const region = sc ? sc.region : (x.region || null);
  const courtScope = sc ? sc.court : (x.court || null);
  const pubAt = status==='published' ? (normDateTime(x.published_at) || new Date().toISOString()) : (status==='scheduled' ? (normDateTime(x.scheduled_at) || normDateTime(x.published_at)) : null);
  const result=db.prepare('INSERT INTO content(type,slug,title_ru,title_tj,title_en,body_ru,body_tj,body_en,excerpt_ru,excerpt_tj,excerpt_en,region,court,ai_meta,status,published_at,author_id,published_by,source_url,source_name,original_date,keywords,seo_title,seo_description,gallery) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(x.type,x.slug,titleRu,pick('titleTj','title_tj'),pick('titleEn','title_en'),sanitizeRichOrNull(pick('bodyRu','body_ru')),sanitizeRichOrNull(pick('bodyTj','body_tj')),sanitizeRichOrNull(pick('bodyEn','body_en')),pick('excerptRu','excerpt_ru'),pick('excerptTj','excerpt_tj'),pick('excerptEn','excerpt_en'),region,courtScope,x.ai_meta ? JSON.stringify(x.ai_meta) : null,status,pubAt,req.user!.id,status==='published' ? req.user!.id : null,pick('sourceUrl','source_url'),pick('sourceName','source_name'),pick('originalDate','original_date'),pick('keywords'),pick('seoTitle','seo_title'),pick('seoDescription','seo_description'),pick('gallery')); audit(req.user!.id,'create',x.type,Number(result.lastInsertRowid)); res.status(201).json({id:result.lastInsertRowid}); });
app.delete('/api/admin/content/:id', auth, requirePerm('content.delete'), (req:Auth,res) => { const sc = scopeOf(req); if(sc === 'DENIED')return res.status(403).json({error:'Forbidden'}); if(sc){ const row = db.prepare('SELECT region,court FROM content WHERE id=?').get(req.params.id) as any; if(!row || !scopeMatches(sc,row))return res.status(403).json({error:'Forbidden'}); } db.prepare('UPDATE content SET deleted_at=CURRENT_TIMESTAMP WHERE id=?').run(req.params.id); audit(req.user!.id,'delete','content',Number(req.params.id)); res.sendStatus(204); });
app.patch('/api/admin/content/:id', auth, (req:Auth,res) => { const sc = scopeOf(req); if(sc === 'DENIED')return res.status(403).json({error:'Forbidden'}); const row = db.prepare('SELECT * FROM content WHERE id=? AND deleted_at IS NULL').get(req.params.id) as any; if(!row)return res.status(404).json({error:'Not found'}); if(sc && !scopeMatches(sc, row))return res.status(403).json({error:'Forbidden'});
  const b = req.body || {};
  const p=z.object({status:contentStatus.optional(),slug:z.string().regex(/^[a-z0-9-]+$/).optional(),titleRu:z.string().min(2).optional(),title_ru:z.string().min(2).optional(),titleTj:z.string().optional(),title_tj:z.string().optional(),titleEn:z.string().optional(),title_en:z.string().optional(),bodyRu:z.string().optional(),body_ru:z.string().optional(),bodyTj:z.string().optional(),body_tj:z.string().optional(),bodyEn:z.string().optional(),body_en:z.string().optional(),excerptRu:z.string().optional(),excerpt_ru:z.string().optional(),excerptTj:z.string().optional(),excerpt_tj:z.string().optional(),excerptEn:z.string().optional(),excerpt_en:z.string().optional(),ai_meta:z.record(z.string(),z.any()).optional(),published_at:z.string().optional(),scheduled_at:z.string().optional(),review_notes:z.string().max(2000).optional(),sourceUrl:z.string().max(500).optional(),source_url:z.string().max(500).optional(),sourceName:z.string().max(160).optional(),source_name:z.string().max(160).optional(),originalDate:z.string().max(32).optional(),original_date:z.string().max(32).optional(),keywords:z.string().max(500).optional(),seoTitle:z.string().max(300).optional(),seo_title:z.string().max(300).optional(),seoDescription:z.string().max(600).optional(),seo_description:z.string().max(600).optional(),gallery:z.string().max(4000).optional()}).safeParse(b); if(!p.success)return res.status(400).json({error:'Invalid content', details: p.error});
  const x=p.data as any; const sets:string[]=[]; const vals:any[]=[];
  const role = (req as any).scoped?.role;
  const hasEdit = hasPerm(role,'content.edit');
  const hasReview = hasPerm(role,'content.review');
  const setCol = (col:string, ...ks:string[]) => { for (const k of ks) { if (x[k] !== undefined) { sets.push(col + '=?'); vals.push(x[k] === '' ? null : x[k]); break; } } };
  // M2: body_* fields are rendered with dangerouslySetInnerHTML → sanitize at write.
  const setRich = (col:string, ...ks:string[]) => { for (const k of ks) { if (x[k] !== undefined) { sets.push(col + '=?'); vals.push(x[k] === '' ? null : sanitizeRich(x[k])); break; } } };
  // CMS-01: body edits require content.edit (reviewers act on status only).
  const fieldTouched = ['slug','titleRu','title_ru','titleTj','title_tj','titleEn','title_en','bodyRu','body_ru','bodyTj','body_tj','bodyEn','body_en','excerptRu','excerpt_ru','excerptTj','excerpt_tj','excerptEn','excerpt_en','ai_meta','published_at','scheduled_at','sourceUrl','source_url','sourceName','source_name','originalDate','original_date','keywords','seoTitle','seo_title','seoDescription','seo_description','gallery'].some((k) => x[k] !== undefined);
  if (fieldTouched && !hasEdit) return res.status(403).json({error:'Forbidden: editing requires edit permission'});
  setCol('slug','slug'); setCol('title_ru','titleRu','title_ru'); setCol('title_tj','titleTj','title_tj'); setCol('title_en','titleEn','title_en');
  setRich('body_ru','bodyRu','body_ru'); setRich('body_tj','bodyTj','body_tj'); setRich('body_en','bodyEn','body_en');
  setCol('excerpt_ru','excerptRu','excerpt_ru'); setCol('excerpt_tj','excerptTj','excerpt_tj'); setCol('excerpt_en','excerptEn','excerpt_en');
  // v2.33.0 provenance + SEO fields
  setCol('source_url','sourceUrl','source_url'); setCol('source_name','sourceName','source_name');
  setCol('original_date','originalDate','original_date'); setCol('keywords','keywords');
  setCol('seo_title','seoTitle','seo_title'); setCol('seo_description','seoDescription','seo_description');
  setCol('gallery','gallery');
  if (x.ai_meta && typeof x.ai_meta === 'object') {
    const curRow = db.prepare('SELECT ai_meta FROM content WHERE id=?').get(req.params.id) as any;
    let cur: Record<string, any> = {};
    try { cur = JSON.parse(curRow?.ai_meta || '{}'); } catch { cur = {}; }
    const merged = { ...cur, ...x.ai_meta };
    sets.push('ai_meta=?'); vals.push(JSON.stringify(merged));
  }
  let newStatus: string | null = null;
  if (x.status !== undefined) {
    newStatus = normStatus(x.status);
    const gate = permForContentStatus(newStatus, hasEdit, hasReview);
    if ('error' in gate) return res.status(400).json({error:'Invalid status'});
    if (!hasPerm(role, gate.perm)) return res.status(403).json({error:`Forbidden: ${gate.action} requires ${gate.perm} permission`});
    // CMS-01 lifecycle side-effects
    if (gate.action === 'reject') {
      const reason = String(x.review_notes ?? '').trim();
      if (!reason && !row.review_notes) return res.status(400).json({error:'Rejection reason required'});
      if (reason) { sets.push('review_notes=?'); vals.push(reason); }
      sets.push('reviewed_by=?'); vals.push(req.user!.id);
      sets.push('reviewed_at=CURRENT_TIMESTAMP');
    }
    if (gate.action === 'approve') {
      sets.push('reviewed_by=?'); vals.push(req.user!.id);
      sets.push('reviewed_at=CURRENT_TIMESTAMP');
      if (x.review_notes !== undefined) { sets.push('review_notes=?'); vals.push(x.review_notes || null); }
    }
    if (gate.action === 'publish') {
      // Snapshot current row so the previous published version stays recoverable.
      try {
        const last = db.prepare('SELECT MAX(version_number) as v FROM content_versions WHERE content_id=?').get(req.params.id) as any;
        db.prepare('INSERT INTO content_versions(content_id,version_number,snapshot_data,created_by,commit_message) VALUES(?,?,?,?,?)')
          .run(req.params.id, (last?.v || 0) + 1, JSON.stringify(row), req.user!.id, `Auto pre-publish snapshot (${newStatus})`);
      } catch {}
      sets.push('published_by=?'); vals.push(req.user!.id);
    }
    sets.push('status=?'); vals.push(newStatus);
  } else if (x.review_notes !== undefined) {
    if (!hasReview) return res.status(403).json({error:'Forbidden'});
    sets.push('review_notes=?'); vals.push(x.review_notes || null);
  }
  const pubAt = x.scheduled_at || x.published_at;
  if (pubAt !== undefined) { sets.push('published_at=?'); vals.push(normDateTime(pubAt)); }
  else if (newStatus === 'published') { sets.push("published_at=CASE WHEN published_at IS NULL THEN CURRENT_TIMESTAMP ELSE published_at END"); }
  if (sets.length === 0) return res.status(400).json({error:'Nothing to update'});
  sets.push('updated_at=CURRENT_TIMESTAMP');
  vals.push(req.params.id);
  try { db.prepare(`UPDATE content SET ${sets.join(',')} WHERE id=?`).run(...vals); } catch { return res.status(409).json({error:'Slug already exists'}); }
  audit(req.user!.id,'update','content',Number(req.params.id)); res.sendStatus(204); });

// Courts
app.get('/api/courts', cache(60), (_req, res) => res.json(db.prepare('SELECT * FROM courts WHERE active=1').all()));
const courtBody = z.object({nameRu:z.string().min(2),nameTj:z.string().optional(),nameEn:z.string().optional(),region:z.string(),type:z.string(),address:z.string().optional(),phone:z.string().optional(),website:z.string().optional(),lat:z.number().optional(),lng:z.number().optional()});
// The table has address_ru/tj/en (no `address` column) — the pre-fix INSERT
// threw a prepare error on every create, and `website` from the form was
// dropped by the old schema. PATCH is what CourtsManager sends on edit.
app.post('/api/admin/courts', auth, requirePerm('courts.manage'), (req:Auth, res) => { if (denyScoped(req,res)) return; const p=courtBody.safeParse(req.body); if(!p.success)return res.status(400).json({error:'Invalid court', details: p.error}); const x=p.data; const result=db.prepare('INSERT INTO courts(name_ru,name_tj,name_en,region,type,address_ru,phone,website,lat,lng) VALUES(?,?,?,?,?,?,?,?,?,?)').run(x.nameRu,x.nameTj||null,x.nameEn||null,x.region,x.type,x.address||null,x.phone||null,x.website||null,x.lat||null,x.lng||null); audit(req.user!.id,'create','court',Number(result.lastInsertRowid)); res.status(201).json({id:result.lastInsertRowid}); });
const courtPatch = z.object({nameRu:z.string().min(2).optional(),nameTj:z.string().optional(),nameEn:z.string().optional(),region:z.string().optional(),type:z.string().optional(),address:z.string().optional(),phone:z.string().optional(),website:z.string().optional(),lat:z.number().optional(),lng:z.number().optional()});
app.patch('/api/admin/courts/:id', auth, requirePerm('courts.manage'), (req:Auth, res) => {
  if (denyScoped(req,res)) return;
  const row = db.prepare('SELECT id FROM courts WHERE id=?').get(req.params.id) as any;
  if (!row) return res.status(404).json({error:'Not found'});
  const p = courtPatch.safeParse(req.body);
  if (!p.success) return res.status(400).json({error:'Invalid court', details: p.error});
  const map: Record<string,string> = { nameRu:'name_ru', nameTj:'name_tj', nameEn:'name_en', region:'region', type:'type', address:'address_ru', phone:'phone', website:'website', lat:'lat', lng:'lng' };
  const sets: string[] = []; const vals: any[] = [];
  for (const [k,col] of Object.entries(map)) { const v = (p.data as any)[k]; if (v !== undefined) { sets.push(`${col}=?`); vals.push(v); } }
  if (sets.length) { vals.push(req.params.id); db.prepare(`UPDATE courts SET ${sets.join(',')} WHERE id=?`).run(...vals); }
  audit(req.user!.id,'update','court',Number(req.params.id));
  res.json({ok:true});
});
app.delete('/api/admin/courts/:id', auth, requirePerm('courts.manage'), (req:Auth, res) => {
  if (denyScoped(req,res)) return;
  const r = db.prepare('DELETE FROM courts WHERE id=?').run(req.params.id);
  if (!r.changes) return res.status(404).json({error:'Not found'});
  audit(req.user!.id,'delete','court',Number(req.params.id));
  res.sendStatus(204);
});

// Judicial Acts
// v2.3.0: filters q (title/number/case), category, doc_type, from/to (act_date ISO).
app.get('/api/judicial_acts', cache(60), (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 120);
  const category = String(req.query.category || '');
  const docType = String(req.query.doc_type || '');
  const from = String(req.query.from || '');
  const to = String(req.query.to || '');
  const where: string[] = ["status='published'"];
  const vals: any[] = [];
  if (q) {
    where.push(containsClause(['title_ru', 'title_tj', 'title_en', 'doc_number', 'case_number']));
    vals.push(...containsValues(5, q));
  }
  if (category) { where.push('category=?'); vals.push(category); }
  if (docType) { where.push('doc_type=?'); vals.push(docType); }
  if (from) { where.push('act_date>=?'); vals.push(from); }
  if (to) { where.push('act_date<=?'); vals.push(to); }
  res.json(
    db.prepare(`SELECT * FROM judicial_acts WHERE ${where.join(' AND ')} ORDER BY published_at DESC LIMIT 200`).all(...vals)
  );
});
// Judicial acts admin CRUD (portal-level)
app.get('/api/admin/judicial-acts', auth, (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const items = db.prepare('SELECT * FROM judicial_acts ORDER BY created_at DESC').all();
  return res.json({ items, total: items.length });
});
app.post('/api/admin/judicial-acts', auth, requirePerm('acts.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const p=z.object({doc_number:z.string().max(64).optional(),doc_type:z.string().max(64).optional(),title_ru:z.string().min(2),title_tj:z.string().optional(),title_en:z.string().optional(),collegium:z.string().max(160).optional(),case_number:z.string().max(64).optional(),act_date:z.string().max(32).optional(),category:z.string().max(120).optional(),file_path:z.string().max(500).optional(),status:z.enum(['draft','published','archived']).default('draft'),published_at:z.string().optional()}).safeParse(req.body || {});
  if(!p.success)return res.status(400).json({error:'Invalid act', details: p.error});
  const x=p.data;
  const pubAt = x.status==='published' ? (normDateTime(x.published_at) || new Date().toISOString()) : null;
  const result=db.prepare('INSERT INTO judicial_acts(title_ru,title_tj,title_en,doc_number,doc_type,collegium,case_number,act_date,category,file_path,status,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(x.title_ru,x.title_tj||null,x.title_en||null,x.doc_number||null,x.doc_type||null,x.collegium||null,x.case_number||null,x.act_date||null,x.category||null,x.file_path||null,x.status,pubAt);
  audit(req.user!.id,'create','judicial_act',Number(result.lastInsertRowid));
  res.status(201).json({id:result.lastInsertRowid});
});
app.patch('/api/admin/judicial-acts/:id', auth, requirePerm('acts.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const p=z.object({doc_number:z.string().max(64).optional(),doc_type:z.string().max(64).optional(),title_ru:z.string().min(2).optional(),title_tj:z.string().optional(),title_en:z.string().optional(),collegium:z.string().max(160).optional(),case_number:z.string().max(64).optional(),act_date:z.string().max(32).optional(),category:z.string().max(120).optional(),file_path:z.string().max(500).nullable().optional(),status:z.enum(['draft','published','archived']).optional(),published_at:z.string().optional()}).safeParse(req.body || {});
  if(!p.success)return res.status(400).json({error:'Invalid act', details: p.error});
  const x=p.data as any; const sets:string[]=[]; const vals:any[]=[];
  for (const col of ['doc_number','doc_type','title_ru','title_tj','title_en','collegium','case_number','act_date','category','file_path']) {
    if (x[col] !== undefined) { sets.push(col + '=?'); vals.push(x[col] === '' ? null : x[col]); }
  }
  if (x.status !== undefined) {
    sets.push('status=?'); vals.push(x.status);
    if (x.status === 'published') sets.push("published_at=COALESCE(?,published_at,CURRENT_TIMESTAMP)");
    else sets.push('published_at=?');
    vals.push(x.published_at ? normDateTime(x.published_at) : null);
  } else if (x.published_at !== undefined) { sets.push('published_at=?'); vals.push(normDateTime(x.published_at)); }
  if (sets.length === 0) return res.status(400).json({error:'Nothing to update'});
  vals.push(req.params.id);
  db.prepare(`UPDATE judicial_acts SET ${sets.join(',')} WHERE id=?`).run(...vals);
  audit(req.user!.id,'update','judicial_act',Number(req.params.id));
  res.sendStatus(204);
});
app.delete('/api/admin/judicial-acts/:id', auth, requirePerm('acts.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  db.prepare('DELETE FROM judicial_acts WHERE id=?').run(req.params.id);
  audit(req.user!.id,'delete','judicial_act',Number(req.params.id));
  res.sendStatus(204);
});

// Shelf Books (legislation bookshelf, portal-level)
// Library writes require library.manage (SEC-01); viewers/court managers read.
const SHELF_PUBLIC_COLS = 'id,title_ru,title_tj,title_en,url,url_ru,url_tj,url_en,badge,kind,cover_theme,cover_text,cover_emblem,cover_bg,cover_image,sort_order,is_visible,source_url,doc_lang,doc_number,act_date,published_at,external_id,synced_at,sync_status,updated_at';
// v2.3.0: list filters q (titles + doc_number), kind, doc_lang.
app.get('/api/shelf-books', cache(60), (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 120);
  const kind = String(req.query.kind || '');
  const docLang = String(req.query.doc_lang || '');
  const where: string[] = ['is_visible=1'];
  const vals: any[] = [];
  if (q) {
    where.push(containsClause(['title_ru', 'title_tj', 'title_en', 'doc_number']));
    vals.push(...containsValues(4, q));
  }
  if (['constitution', 'code', 'law', 'document', 'quote', 'other'].includes(kind)) {
    where.push('kind=?');
    vals.push(kind);
  }
  if (['tj', 'ru', 'en', 'multi'].includes(docLang)) {
    where.push('(doc_lang=? OR doc_lang IS NULL OR doc_lang=?)');
    vals.push(docLang, 'auto');
  }
  res.json(
    db.prepare(`SELECT ${SHELF_PUBLIC_COLS} FROM shelf_books WHERE ${where.join(' AND ')} ORDER BY sort_order, id LIMIT 200`).all(...vals)
  );
});
app.get('/api/shelf-books/:id', cache(60), (req, res) => {
  const row = db.prepare('SELECT * FROM shelf_books WHERE id=? AND is_visible=1').get(req.params.id) as any;
  if (!row) return res.status(404).json({ error: 'Not found' });
  // Related documents: same kind, visible, excluding self.
  let related: any[] = [];
  try {
    related = db.prepare(
      `SELECT ${SHELF_PUBLIC_COLS} FROM shelf_books WHERE is_visible=1 AND id!=? AND (kind=? OR ? IS NULL) ORDER BY sort_order, id LIMIT 5`
    ).all(req.params.id, row.kind || null, row.kind || null) as any[];
  } catch { related = []; }
  res.json({ ...row, related });
});
app.get('/api/admin/shelf-books', auth, (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const items = db.prepare(`SELECT ${SHELF_PUBLIC_COLS},created_at FROM shelf_books ORDER BY sort_order, id`).all();
  return res.json({ items, total: items.length });
});
app.post('/api/admin/shelf-books', auth, requirePerm('library.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;

  const p=z.object({title_ru:z.string().min(2),title_tj:z.string().optional(),title_en:z.string().optional(),url:z.string().max(1000).optional(),url_ru:z.string().max(1000).optional(),url_tj:z.string().max(1000).optional(),url_en:z.string().max(1000).optional(),badge:z.string().max(32).optional(),kind:z.enum(['constitution','code','law','document','quote','other']).optional(),content:z.string().max(5000000).optional(),content_ru:z.string().max(5000000).optional(),content_tj:z.string().max(5000000).optional(),content_en:z.string().max(5000000).optional(),doc_lang:z.enum(['tj','ru','en','multi','auto']).optional(),doc_number:z.string().max(64).optional(),act_date:z.string().max(32).optional(),published_at:z.string().optional(),external_id:z.string().max(200).optional(),source_url:z.string().max(1000).optional(),cover_text:z.string().max(300).optional(),cover_emblem:z.string().max(32).optional(),cover_bg:z.string().max(120).optional(),cover_image:z.string().max(1000).optional(),cover_theme:z.number().int().min(0).max(9).default(0),sort_order:z.number().int().default(0),is_visible:z.number().int().min(0).max(1).default(1)}).safeParse(req.body || {});
  if(!p.success)return res.status(400).json({error:'Invalid book', details: p.error});
  const x=p.data as any;
  // Back-compat: if legacy content/url provided without lang-specific, distribute by doc_lang
  let cr = x.content_ru ?? null, ct = x.content_tj ?? null, ce = x.content_en ?? null;
  const legacy = x.content ?? null;
  if (legacy && !cr && !ct && !ce) {
    if (x.doc_lang === 'tj') ct = legacy;
    else if (x.doc_lang === 'en') ce = legacy;
    else if (x.doc_lang === 'ru') cr = legacy;
    else cr = legacy; // default ru
  }
  // M2: sanitize rich HTML at write time (rendered with dangerouslySetInnerHTML).
  cr = sanitizeRichOrNull(cr); ct = sanitizeRichOrNull(ct); ce = sanitizeRichOrNull(ce);
  const fallbackContent = cr || ct || ce || legacy || null;
  let urlRu = x.url_ru ?? null, urlTj = x.url_tj ?? null, urlEn = x.url_en ?? null;
  const legacyUrl = x.url ?? null;
  if (legacyUrl && !urlRu && !urlTj && !urlEn) {
    if (x.doc_lang === 'tj') urlTj = legacyUrl;
    else if (x.doc_lang === 'en') urlEn = legacyUrl;
    else if (x.doc_lang === 'ru') urlRu = legacyUrl;
    else urlRu = legacyUrl;
  }
  const fallbackUrl = urlRu || urlTj || urlEn || legacyUrl || null;
  const result=db.prepare('INSERT INTO shelf_books(title_ru,title_tj,title_en,url,url_ru,url_tj,url_en,badge,kind,content,content_ru,content_tj,content_en,doc_lang,doc_number,act_date,published_at,external_id,source_url,cover_text,cover_emblem,cover_bg,cover_image,cover_theme,sort_order,is_visible) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(x.title_ru,x.title_tj||null,x.title_en||null,fallbackUrl,urlRu,urlTj,urlEn,x.badge||'PDF',x.kind||null,fallbackContent,cr,ct,ce,x.doc_lang||null,x.doc_number||null,x.act_date||null,normDateTime(x.published_at),x.external_id||null,x.source_url||null,x.cover_text||null,x.cover_emblem||null,x.cover_bg||null,x.cover_image||null,x.cover_theme,x.sort_order,x.is_visible);
  audit(req.user!.id,'create','shelf_book',Number(result.lastInsertRowid));
  res.status(201).json({id:result.lastInsertRowid});
});
app.post('/api/admin/shelf-books/seed', auth, requirePerm('library.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;

  const p=z.object({items:z.array(z.object({title_ru:z.string().min(1),title_tj:z.string().optional(),title_en:z.string().optional(),url:z.string().max(1000).optional(),badge:z.string().max(32).optional()})).max(200)}).safeParse(req.body || {});
  if(!p.success)return res.status(400).json({error:'Invalid seed', details: p.error});
  const existing = new Set((db.prepare('SELECT url FROM shelf_books WHERE url IS NOT NULL').all() as any[]).map((r) => r.url));
  const stmt = db.prepare('INSERT INTO shelf_books(title_ru,title_tj,title_en,url,badge,cover_theme,sort_order,is_visible) VALUES(?,?,?,?,?,?,?,?)');
  let inserted = 0;
  p.data.items.forEach((b, i) => {
    if (b.url && existing.has(b.url)) return;
    stmt.run(b.title_ru, b.title_tj||null, b.title_en||null, b.url||null, b.badge||'PDF', i % 5, (db.prepare('SELECT COALESCE(MAX(sort_order),-1)+1 AS n FROM shelf_books').get() as any).n, 1);
    inserted++;
  });
  audit(req.user!.id,'seed','shelf_book',inserted);
  res.status(201).json({ inserted });
});
app.patch('/api/admin/shelf-books/:id', auth, requirePerm('library.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;

  const p=z.object({title_ru:z.string().min(2).optional(),title_tj:z.string().nullable().optional(),title_en:z.string().nullable().optional(),url:z.string().max(1000).nullable().optional(),url_ru:z.string().max(1000).nullable().optional(),url_tj:z.string().max(1000).nullable().optional(),url_en:z.string().max(1000).nullable().optional(),badge:z.string().max(32).nullable().optional(),kind:z.enum(['constitution','code','law','document','quote','other']).nullable().optional(),content:z.string().max(5000000).nullable().optional(),content_ru:z.string().max(5000000).nullable().optional(),content_tj:z.string().max(5000000).nullable().optional(),content_en:z.string().max(5000000).nullable().optional(),doc_lang:z.enum(['tj','ru','en','multi','auto']).nullable().optional(),doc_number:z.string().max(64).nullable().optional(),act_date:z.string().max(32).nullable().optional(),published_at:z.string().nullable().optional(),external_id:z.string().max(200).nullable().optional(),source_url:z.string().max(1000).nullable().optional(),cover_text:z.string().max(300).nullable().optional(),cover_emblem:z.string().max(32).nullable().optional(),cover_bg:z.string().max(120).nullable().optional(),cover_image:z.string().max(1000).nullable().optional(),cover_theme:z.number().int().min(0).max(9).optional(),sort_order:z.number().int().optional(),is_visible:z.number().int().min(0).max(1).optional()}).safeParse(req.body || {});
  if(!p.success)return res.status(400).json({error:'Invalid book', details: p.error});
  const x=p.data as any; const sets:string[]=[]; const vals:any[]=[];
  const touchedContent = ['content','content_ru','content_tj','content_en','url','url_ru','url_tj','url_en'].some((c) => x[c] !== undefined);
  // v2.3.0: snapshot previous row before document-body writes (version history).
  if (touchedContent) {
    try {
      const cur = db.prepare('SELECT * FROM shelf_books WHERE id=?').get(req.params.id);
      if (cur) {
        const last = db.prepare('SELECT MAX(version_number) as v FROM shelf_book_versions WHERE book_id=?').get(req.params.id) as any;
        db.prepare('INSERT INTO shelf_book_versions(book_id,version_number,snapshot_data,created_by,commit_message) VALUES(?,?,?,?,?)')
          .run(req.params.id, (last?.v || 0) + 1, JSON.stringify(cur), req.user!.id, 'Auto snapshot before update');
      }
    } catch {}
  }
  for (const col of ['title_ru','title_tj','title_en','url','url_ru','url_tj','url_en','badge','kind','content','content_ru','content_tj','content_en','doc_lang','doc_number','act_date','external_id','source_url','cover_text','cover_emblem','cover_bg','cover_image','cover_theme','sort_order','is_visible']) {
    if (x[col] !== undefined) {
      let v = x[col] === '' ? null : x[col];
      if (v !== null && RICH_CONTENT_COLS.has(col) && typeof v === 'string') v = sanitizeRich(v); // M2
      sets.push(col + '=?'); vals.push(v);
    }
  }
  if (x.published_at !== undefined) { sets.push('published_at=?'); vals.push(normDateTime(x.published_at)); }
  if (sets.length === 0) return res.status(400).json({error:'Nothing to update'});
  sets.push('updated_at=CURRENT_TIMESTAMP');
  vals.push(req.params.id);
  db.prepare(`UPDATE shelf_books SET ${sets.join(',')} WHERE id=?`).run(...vals);
  audit(req.user!.id,'update','shelf_book',Number(req.params.id));
  res.sendStatus(204);
});
// v2.3.0: shelf-book version history (list + rollback), mirrors content versions.
app.get('/api/admin/shelf-books/:id/versions', auth, (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  res.json(db.prepare('SELECT id, version_number, created_by, created_at, commit_message FROM shelf_book_versions WHERE book_id=? ORDER BY version_number DESC').all(req.params.id));
});
app.post('/api/admin/shelf-books/:id/rollback', auth, requirePerm('library.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const v = db.prepare('SELECT snapshot_data FROM shelf_book_versions WHERE book_id=? AND version_number=?').get(req.params.id, req.body?.version_number) as any;
  if (!v) return res.status(404).json({ error: 'Version not found' });
  const snap = JSON.parse(v.snapshot_data);
  const cols = ['title_ru','title_tj','title_en','url','url_ru','url_tj','url_en','badge','kind','content','content_ru','content_tj','content_en','doc_lang','doc_number','act_date','published_at','external_id','source_url','cover_text','cover_emblem','cover_bg','cover_image','cover_theme','sort_order','is_visible'];
  // M2: snapshots may predate write-time sanitization — sanitize on restore.
  db.prepare(`UPDATE shelf_books SET ${cols.map((c) => c + '=?').join(',')}, updated_at=CURRENT_TIMESTAMP WHERE id=?`)
    .run(...cols.map((c) => { const v = snap[c] ?? null; return (v !== null && RICH_CONTENT_COLS.has(c) && typeof v === 'string') ? sanitizeRich(v) : v; }), req.params.id);
  audit(req.user!.id,'rollback','shelf_book',Number(req.params.id));
  res.json({ success: true });
});
// v2.3.0: ADLIA-sync architecture — re-import from the book's own source_url
// (allowlisted hosts only). sync_status: ok | short | failed + synced_at stamp.
app.post('/api/admin/shelf-books/:id/sync', auth, requirePerm('library.manage'), async (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const row = db.prepare('SELECT id, source_url FROM shelf_books WHERE id=?').get(req.params.id) as any;
  if (!row) return res.status(404).json({ error: 'Not found' });
  if (!row.source_url) return res.status(422).json({ error: 'No source_url to sync from' });
  let parsed: URL;
  try { parsed = new URL(row.source_url); } catch { return res.status(400).json({ error: 'Bad source_url' }); }
  if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || !LIB_PDF_HOSTS.includes(parsed.hostname.toLowerCase())) {
    return res.status(403).json({ error: 'Host not allowed' });
  }
  try {
    const html = await fetchCapped(row.source_url, { allowHosts: LIB_PDF_HOSTS, timeoutMs: 90000, maxBytes: 32 * 1024 * 1024 });
    const text = sanitizeRich(cleanImportedText(html.toString('utf8')));
    if (text.length < 500) {
      db.prepare("UPDATE shelf_books SET sync_status='short', synced_at=CURRENT_TIMESTAMP WHERE id=?").run(req.params.id);
      return res.status(422).json({ error: 'Document text too short or unreachable' });
    }
    db.prepare('UPDATE shelf_books SET content=?, content_ru=COALESCE(content_ru, ?), content_tj=COALESCE(content_tj, ?), content_en=COALESCE(content_en, ?), sync_status=?, synced_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP WHERE id=?')
      .run(text, text, text, text, 'ok', req.params.id);
    audit(req.user!.id,'sync','shelf_book',Number(req.params.id));
    bumpSync();
    res.json({ chars: text.length, sync_status: 'ok' });
  } catch (e:any) {
    try { db.prepare("UPDATE shelf_books SET sync_status='failed', synced_at=CURRENT_TIMESTAMP WHERE id=?").run(req.params.id); } catch {}
    res.status(502).json({ error: 'Sync failed', details: String(e?.message || e).slice(0, 300) });
  }
});
app.delete('/api/admin/shelf-books/:id', auth, requirePerm('library.manage'), (req:Auth,res) => {
  if (denyScoped(req,res)) return;

  db.prepare('DELETE FROM shelf_books WHERE id=?').run(req.params.id);
  audit(req.user!.id,'delete','shelf_book',Number(req.params.id));
  res.sendStatus(204);
});
app.get('/api/admin/shelf-books/:id', auth, (req:Auth,res) => {
  if (denyScoped(req,res)) return;
  const row = db.prepare('SELECT * FROM shelf_books WHERE id=?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});
// Proxy remote PDFs through the server (browser CORS blocks direct
// fetching from official portals). Host allowlist only - not an open proxy.
const LIB_PDF_HOSTS = ['sud.tj', 'www.sud.tj', 'president.tj', 'www.president.tj', 'adliya.tj', 'www.adliya.tj', 'qonunguzori.tj', 'www.qonunguzori.tj'];
app.get('/api/library/pdf', async (req, res) => {
  const u = String(req.query.url || '');
  let parsed: URL;
  try {
    parsed = new URL(u);
  } catch {
    return res.status(400).json({ error: 'Bad url' });
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return res.status(400).json({ error: 'Bad url' });
  if (!LIB_PDF_HOSTS.includes(parsed.hostname.toLowerCase())) return res.status(403).json({ error: 'Host not allowed' });
  try {
    const data = await fetchCapped(u, { allowHosts: LIB_PDF_HOSTS, timeoutMs: 90000, maxBytes: 50 * 1024 * 1024 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(data);
  } catch (e: any) {
    res.status(502).json({ error: 'Fetch failed', details: String(e?.message || e).slice(0, 200) });
  }
});
// Import full text of a legislation document by URL (official portals
// allowlist only, e.g. adliya.tj). Cross-platform fetch (IPv4-first DNS).
app.post('/api/admin/library/import', auth, requirePerm('library.manage'), async (req:Auth,res) => {
  if (denyScoped(req,res)) return;

  const p=z.object({bookId:z.number().int(),sourceUrl:z.string().max(1000)}).safeParse(req.body || {});
  if(!p.success)return res.status(400).json({error:'Invalid import', details: p.error});
  let parsed: URL;
  try {
    parsed = new URL(p.data.sourceUrl);
  } catch {
    return res.status(400).json({ error: 'Bad url' });
  }
  if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || !LIB_PDF_HOSTS.includes(parsed.hostname.toLowerCase())) {
    return res.status(403).json({ error: 'Host not allowed' });
  }
  try {
    const url = parsed.toString();
    const html = await fetchCapped(url, { allowHosts: LIB_PDF_HOSTS, timeoutMs: 90000, maxBytes: 32 * 1024 * 1024 });
    const text = sanitizeRich(cleanImportedText(html.toString('utf8')));
    if (text.length < 500) return res.status(422).json({ error: 'Document text too short or unreachable', gotBytes: html.length, gotChars: text.length });
    // Fill legacy content + all lang variants so language switch works even if doc was imported before multilingual support
    db.prepare('UPDATE shelf_books SET content=?, content_ru=COALESCE(content_ru, ?), content_tj=COALESCE(content_tj, ?), content_en=COALESCE(content_en, ?), source_url=?, updated_at=CURRENT_TIMESTAMP WHERE id=?').run(text, text, text, text, url, p.data.bookId);
    audit(req.user!.id,'import','shelf_book',Number(p.data.bookId));
    bumpSync();
    res.json({ chars: text.length });
  } catch (e:any) {
    res.status(502).json({ error: 'Import failed', details: String(e?.message || e).slice(0, 300) });
  }
});
// Library file storage: data/library/<kind>/ (books, laws, documents, quotes...)
const libraryDir = path.join(dataDir, 'library');
try { fs.mkdirSync(libraryDir, { recursive: true }); } catch { /* virtual FS on Workers */ }
app.use('/library-files', isWorkerRuntime()
  ? serveStoredFiles('/library-files', 'library', 3600)
  : express.static(libraryDir, { setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff') }));
const LIBRARY_UPLOAD_MIME = /^(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document|text\/plain|text\/markdown|image\/(png|jpeg|webp|gif))$/;
const LIBRARY_UPLOAD_EXT = ['.pdf', '.doc', '.docx', '.txt', '.md', '.png', '.jpg', '.jpeg', '.webp', '.gif'];
app.post('/api/admin/library/upload', auth, requirePerm('library.manage'), libraryUpload.single('file'), async (req:Auth, res) => {
  if (denyScoped(req,res)) return;

  const f = (req as any).file;
  if (!f || !Buffer.isBuffer(f.buffer)) return res.status(400).json({ error: 'No file uploaded' });
  try {
    const buf = f.buffer;
    const sniff = await fileTypeFromBuffer(buf);
    const detected = sniff ? String(sniff.mime) : '';
    const origName = String(f.originalname || 'file');
    const ext = String((sniff ? '.' + sniff.ext : path.extname(origName)) || '').toLowerCase();
    const kind = ['constitution', 'code', 'law', 'document', 'quote', 'other', 'covers'].includes(String(req.query.kind || '')) ? String(req.query.kind) : 'document';
    const isTextExt = ext === '.txt' || ext === '.md';
    const mimeOk = LIBRARY_UPLOAD_MIME.test(detected) || (isTextExt && (!detected || detected.startsWith('text/')));
    if (!mimeOk || !LIBRARY_UPLOAD_EXT.includes(ext)) {
      return res.status(415).json({ error: 'Unsupported file type' });
    }
    const dir = path.join(libraryDir, kind);
    try { fs.mkdirSync(dir, { recursive: true }); } catch {}
    const stem = (path.basename(origName, ext).replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-80) || 'file');
    const filename = `${Date.now()}-${stem}${ext}`;
    saveStoredFile(`library/${kind}/${filename}`, buf, detected);
    audit(req.user!.id, 'upload', 'library_file', undefined);
    res.status(201).json({ url: `/library-files/${kind}/${filename}`, size: buf.length });
  } catch (e:any) {
    if (!res.headersSent) res.status(400).json({ error: 'Upload failed' });
  }
});
app.use('/api/admin/library/upload', multerErrors);
app.use('/api/admin/media', multerErrors);

// SEC-04: backup & restore. Persistent data = data/sudtj.sqlite (WAL) +
// data/library + uploads dir. Backups live in data/backups/<name>/ with a
// manifest; retention keeps the newest 5. Redundancy note: copy backups
// off-host (see Project_Snapshot recovery procedure).
const backupDir = path.join(dataDir, 'backups');
try { fs.mkdirSync(backupDir, { recursive: true }); } catch {}
// A Durable Object has no VACUUM INTO / ATTACH DATABASE, so the disk-based
// backup and restore flow stays a PC-only feature; on Cloudflare the platform
// keeps the data durable and versioned.
app.use(['/api/admin/backup', '/api/admin/backups', '/api/admin/restore'], (_req, res, next) => {
  if (isWorkerRuntime()) return res.status(501).json({ error: 'Backup and restore run on the local server only' });
  next();
});
const BACKUP_KEEP = 5;
const sqlQuote = (p: string) => `'${p.replace(/'/g, "''")}'`;
const sqlIdent = (n: string) => `"${n.replace(/"/g, '""')}"`;
const dirSize = (d: string): number => {
  let total = 0;
  try {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) total += dirSize(p);
      else { try { total += fs.statSync(p).size; } catch {} }
    }
  } catch {}
  return total;
};
app.get('/api/admin/backups', auth, requirePerm('users.manage'), (_req: Auth, res) => {
  if (denyScoped(_req as Auth, res)) return;
  const out: any[] = [];
  try {
    for (const e of fs.readdirSync(backupDir, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      let manifest: any = null;
      try { manifest = JSON.parse(fs.readFileSync(path.join(backupDir, e.name, 'manifest.json'), 'utf8')); } catch {}
      out.push({ name: e.name, manifest });
    }
  } catch {}
  out.sort((a, b) => (a.name < b.name ? 1 : -1));
  res.json({ items: out, total: out.length });
});
app.post('/api/admin/backup', auth, requirePerm('users.manage'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  try {
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const name = `backup-${ts}`;
    const dir = path.join(backupDir, name);
    fs.mkdirSync(dir, { recursive: true });
    db.exec(`VACUUM INTO ${sqlQuote(path.join(dir, 'sudtj.sqlite'))}`);
    try { fs.cpSync(uploadDir, path.join(dir, 'uploads'), { recursive: true }); } catch {}
    try { fs.cpSync(libraryDir, path.join(dir, 'library'), { recursive: true }); } catch {}
    const tables: Record<string, number> = {};
    try {
      const names = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all() as any[];
      for (const t of names) {
        try { tables[t.name] = (db.prepare(`SELECT count(*) c FROM ${sqlIdent(t.name)}`).get() as any)?.c ?? 0; } catch {}
      }
    } catch {}
    const manifest = {
      name, createdAt: new Date().toISOString(), createdBy: req.user!.id,
      tables, uploadsBytes: dirSize(uploadDir), libraryBytes: dirSize(libraryDir),
    };
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    // Retention: keep newest BACKUP_KEEP backups + 2 newest pre-restore safety copies
    try {
      const dirs = fs.readdirSync(backupDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).filter((n) => n.startsWith('backup-')).sort();
      while (dirs.length > BACKUP_KEEP) {
        const old = dirs.shift()!;
        fs.rmSync(path.join(backupDir, old), { recursive: true, force: true });
      }
      const safeties = fs.readdirSync(backupDir).filter((n) => n.startsWith('pre-restore-') && n.endsWith('.sqlite')).sort();
      while (safeties.length > 2) {
        const old = safeties.shift()!;
        try { fs.rmSync(path.join(backupDir, old), { force: true }); } catch {}
      }
    } catch {}
    audit(req.user!.id, 'backup', 'system', undefined);
    res.status(201).json(manifest);
  } catch (e: any) {
    res.status(500).json({ error: 'Backup failed', details: String(e?.message || e).slice(0, 200) });
  }
});
app.post('/api/admin/restore', auth, requirePerm('users.manage'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const p = z.object({ name: z.string().regex(/^[a-zA-Z0-9_-]+$/) }).safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: 'Invalid backup name' });
  const dir = path.join(backupDir, p.data.name);
  const dbFile = path.join(dir, 'sudtj.sqlite');
  if (!dir.startsWith(backupDir) || !fs.existsSync(dbFile)) return res.status(404).json({ error: 'Backup not found' });
  try {
    // 0) Safety copy of the live DB first.
    const safety = path.join(backupDir, `pre-restore-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite`);
    db.exec(`VACUUM INTO ${sqlQuote(safety)}`);
    // 1) Integrity check on a separate read-only handle (never touches live data).
    const chk = new Database(dbFile, { readonly: true });
    const ok = (chk.prepare('PRAGMA integrity_check').get() as any)?.integrity_check === 'ok';
    // Exclude FTS5 virtual table + its shadow tables (rebuilt via triggers/rebuild below).
    const srcTables = chk.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'knowledge_chunks_fts%' AND name NOT LIKE '%_fts_data' AND name NOT LIKE '%_fts_idx' AND name NOT LIKE '%_fts_content' AND name NOT LIKE '%_fts_docsize' AND name NOT LIKE '%_fts_config'").all() as any[];
    chk.close();
    if (!ok) return res.status(422).json({ error: 'Backup integrity check failed' });
    // 2) Atomic table copy inside one transaction (FTS rebuilds via triggers).
    db.exec(`ATTACH DATABASE ${sqlQuote(dbFile)} AS src`);
    try {
      const stmts: string[] = ['BEGIN;'];
      for (const t of srcTables) {
        stmts.push(`DELETE FROM ${sqlIdent(t.name)};`);
        stmts.push(`INSERT INTO ${sqlIdent(t.name)} SELECT * FROM ${sqlIdent('src')}.${sqlIdent(t.name)};`);
      }
      stmts.push('COMMIT;');
      db.exec(stmts.join(''));
      // Best-effort extras (absent when no AUTOINCREMENT / no FTS content).
      try {
        db.exec(
          `INSERT OR REPLACE INTO sqlite_sequence SELECT * FROM ${sqlIdent('src')}.sqlite_sequence`
        );
      } catch {}
      try { db.exec(`INSERT INTO ${sqlIdent('knowledge_chunks_fts')}(${sqlIdent('knowledge_chunks_fts')}) VALUES('rebuild')`); } catch {}
    } catch (e) {
      try { db.exec('ROLLBACK;'); } catch {}
      throw e;
    } finally {
      try { db.exec('DETACH DATABASE src'); } catch {}
    }
    // 3) Files (merge/overwrite; restart recommended after restore).
    try { fs.cpSync(path.join(dir, 'uploads'), uploadDir, { recursive: true }); } catch {}
    try { fs.cpSync(path.join(dir, 'library'), libraryDir, { recursive: true }); } catch {}
    bumpSync();
    audit(req.user!.id, 'restore', 'system', undefined);
    res.json({ restored: p.data.name, safetyCopy: path.basename(safety) });
  } catch (e: any) {
    console.error('[restore] failed:', e);
    res.status(500).json({ error: 'Restore failed', details: String(e?.message || e).slice(0, 500) });
  }
});

// Leadership
app.get('/api/leadership', cache(60), (req, res) => {
  const court = String(req.query.court || 'all');
  if (court === 'all') return res.json(db.prepare("SELECT * FROM leadership WHERE status='active' ORDER BY sort_order ASC").all());
  return res.json(db.prepare("SELECT * FROM leadership WHERE status='active' AND court_id=? ORDER BY sort_order ASC").all(court));
});
app.get('/api/admin/leadership', auth, (req:Auth, res) => {
  const sc = scopeOf(req);
  if (sc === 'DENIED') return res.status(403).json({error:'Forbidden'});
  if (sc) return res.json(db.prepare('SELECT * FROM leadership WHERE court_id=? ORDER BY sort_order ASC').all(sc.site));
  const court = String((req.query as any).court || 'all');
  if (court === 'all') return res.json(db.prepare('SELECT * FROM leadership ORDER BY sort_order ASC').all());
  return res.json(db.prepare('SELECT * FROM leadership WHERE court_id=? ORDER BY sort_order ASC').all(court));
});
app.post('/api/admin/leadership', auth, requirePerm('leadership.manage'), (req:Auth, res) => {
  const p = z.object({ nameRu: z.string().min(2), nameTj: z.string().optional(), nameEn: z.string().optional(), titleRu: z.string().optional(), titleTj: z.string().optional(), titleEn: z.string().optional(), courtId: z.string().max(64).optional(), sortOrder: z.number().int().optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid leader', details: p.error });
  const x = p.data;
  const sc = scopeOf(req);
  if (sc === 'DENIED') return res.status(403).json({error:'Forbidden'});
  const courtId = sc ? sc.site : (x.courtId || null);
  const maxSort = (db.prepare('SELECT COALESCE(MAX(sort_order),0) as m FROM leadership').get() as any).m;
  const result = db.prepare('INSERT INTO leadership (name_ru, name_tj, name_en, title_ru, title_tj, title_en, court_id, sort_order, status) VALUES (?,?,?,?,?,?,?,?,?)').run(x.nameRu, x.nameTj || null, x.nameEn || null, x.titleRu || null, x.titleTj || null, x.titleEn || null, courtId, x.sortOrder ?? (maxSort + 1), 'active');
  audit(req.user!.id, 'create', 'leadership', Number(result.lastInsertRowid));
  res.status(201).json({ id: result.lastInsertRowid });
});
app.delete('/api/admin/leadership/:id', auth, requirePerm('leadership.manage'), (req:Auth, res) => { const sc = scopeOf(req); if(sc === 'DENIED')return res.status(403).json({error:'Forbidden'}); if(sc){ const row = db.prepare('SELECT court_id FROM leadership WHERE id=?').get(req.params.id) as any; if(!row || row.court_id !== sc.site)return res.status(403).json({error:'Forbidden'}); } db.prepare('DELETE FROM leadership WHERE id=?').run(req.params.id); audit(req.user!.id, 'delete', 'leadership', Number(req.params.id)); res.sendStatus(204); });
app.post('/api/admin/hearings', auth, requirePerm('hearings.manage'), (req:Auth, res) => {
  const p = z.object({ courtRu: z.string().min(2), courtTj: z.string().optional(), judgeRu: z.string().max(160).optional(), judgeTj: z.string().max(160).optional(), hearingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), hearingTime: z.string().max(16).optional(), categoryRu: z.string().max(160).optional(), categoryTj: z.string().max(160).optional(), partiesRu: z.string().max(500).optional(), partiesTj: z.string().max(500).optional(), room: z.string().max(64).optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid hearing', details: p.error });
  const x = p.data;
  const sc = scopeOf(req);
  if (sc === 'DENIED') return res.status(403).json({error:'Forbidden'});
  const courtRu = sc ? sc.courtName : x.courtRu;
  const courtTj = sc ? sc.courtName : (x.courtTj || null);
  const result = db.prepare('INSERT INTO hearings (court_ru, court_tj, judge_ru, judge_tj, hearing_date, hearing_time, category_ru, category_tj, parties_ru, parties_tj, room) VALUES (?,?,?,?,?,?,?,?,?,?,?)').run(courtRu, courtTj, x.judgeRu || null, x.judgeTj || null, x.hearingDate, x.hearingTime || null, x.categoryRu || null, x.categoryTj || null, x.partiesRu || null, x.partiesTj || null, x.room || null);
  audit(req.user!.id, 'create', 'hearing', Number(result.lastInsertRowid));
  res.status(201).json({ id: result.lastInsertRowid });
});
app.delete('/api/admin/hearings/:id', auth, requirePerm('hearings.manage'), (req:Auth, res) => { const sc = scopeOf(req); if(sc === 'DENIED')return res.status(403).json({error:'Forbidden'}); if(sc){ const row = db.prepare('SELECT court_ru FROM hearings WHERE id=?').get(req.params.id) as any; if(!row || row.court_ru !== sc.courtName)return res.status(403).json({error:'Forbidden'}); } db.prepare('DELETE FROM hearings WHERE id=?').run(req.params.id); audit(req.user!.id, 'delete', 'hearing', Number(req.params.id)); res.sendStatus(204); });

// Region Clusters & Courts Topology
app.get('/api/region_clusters', cache(60), (_req, res) => res.json(db.prepare('SELECT * FROM region_clusters').all()));

// Hearings
app.get('/api/hearings', cache(60), (req, res) => {
  const court = String(req.query.court || 'all');
  if (court === 'all') return res.json(db.prepare('SELECT * FROM hearings ORDER BY hearing_date DESC LIMIT 50').all());
  return res.json(
    db.prepare(`SELECT * FROM hearings WHERE ${containsClause(['court_ru', 'court_tj', 'court_en'])} ORDER BY hearing_date DESC LIMIT 50`)
      .all(...containsValues(3, court))
  );
});

// Sample Docs — the public Document Center is a read-only showcase of examples
// uploaded by administrators. Responses carry all three languages and the
// download URL of the stored file (if one is attached).
const SAMPLE_DOC_ADMIN_SELECT = `SELECT d.*, m.filename AS media_filename, m.original_name AS media_original_name
  FROM sample_docs d LEFT JOIN media m ON d.file_id = m.id`;
const mapSampleDoc = (r: any) => ({
  id: r.id,
  title_ru: r.title_ru || '',
  title_tj: r.title_tj || '',
  title_en: r.title_en || '',
  category_ru: r.category_ru || '',
  category_tj: r.category_tj || '',
  category_en: r.category_en || '',
  format: r.format || '',
  file_size: r.file_size || '',
  file_id: r.file_id ?? null,
  file_url: r.media_filename ? `/uploads/${String(r.media_filename).replace(/\\/g, '/')}` : null,
  file_name: r.media_original_name || null,
});
app.get('/api/sample_docs', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  const rows = db.prepare(`${SAMPLE_DOC_ADMIN_SELECT} ORDER BY d.id`).all() as any[];
  res.json(rows.map(mapSampleDoc));
});

// Admin: example documents CRUD + optional file upload (PDF/DOCX/DOC/ODT/RTF/TXT, max 10 MB)
const SAMPLE_DOC_EXT_META: Record<string, { mimes: string[]; label: string }> = {
  '.pdf': { mimes: ['application/pdf'], label: 'PDF' },
  '.docx': { mimes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'], label: 'DOCX' },
  '.doc': { mimes: ['application/msword', 'application/x-ole-storage'], label: 'DOC' },
  '.odt': { mimes: ['application/vnd.oasis.opendocument.text'], label: 'ODT' },
  '.rtf': { mimes: ['application/rtf', 'text/rtf'], label: 'RTF' },
  '.txt': { mimes: ['text/plain'], label: 'TXT' },
};
const formatSampleDocBytes = (n: number) =>
  n >= 1024 * 1024 ? `${(n / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
const sampleDocHttpError = (message: string, status: number) => Object.assign(new Error(message), { status });
const storeSampleDocFile = async (f: any, userId: number): Promise<{ mediaId: number; format: string; fileSize: string }> => {
  if (!f || !Buffer.isBuffer(f.buffer)) throw sampleDocHttpError('No file uploaded', 400);
  const buf = f.buffer as Buffer;
  const origName = String(f.originalname || 'file');
  const ext = path.extname(origName).toLowerCase();
  const meta = SAMPLE_DOC_EXT_META[ext];
  if (!meta) throw sampleDocHttpError('Unsupported file type', 415);
  const sniff = await fileTypeFromBuffer(buf);
  const detected = sniff ? String(sniff.mime) : '';
  if (detected) {
    if (!meta.mimes.includes(detected)) throw sampleDocHttpError('Unsupported file type', 415);
  } else if (ext === '.pdf' || ext === '.docx' || ext === '.odt') {
    throw sampleDocHttpError('Unsupported file type', 415);
  }
  const mime = detected || meta.mimes[0] || 'application/octet-stream';
  const stem = (path.basename(origName, ext).replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-100) || 'document');
  const filename = `${Date.now()}-${stem}${ext}`;
  saveStoredFile(`uploads/${filename}`, buf, mime);
  const result = db.prepare('INSERT INTO media (filename, original_name, mime_type, size, uploaded_by) VALUES (?, ?, ?, ?, ?)')
    .run(filename, origName, mime, buf.length, userId);
  return { mediaId: Number(result.lastInsertRowid), format: meta.label, fileSize: formatSampleDocBytes(buf.length) };
};
const removeSampleDocFile = (fileId: number | null | undefined) => {
  if (!fileId) return;
  const media = db.prepare('SELECT filename FROM media WHERE id=?').get(fileId) as any;
  if (media?.filename) deleteStoredFile(`uploads/${String(media.filename).replace(/\\/g, '/')}`);
  db.prepare('DELETE FROM media WHERE id=?').run(fileId);
};
const sampleDocFieldsSchema = z.object({
  title_ru: z.string().trim().min(2).max(300),
  title_tj: z.string().trim().max(300).optional(),
  title_en: z.string().trim().max(300).optional(),
  category_ru: z.string().trim().max(160).optional(),
  category_tj: z.string().trim().max(160).optional(),
  category_en: z.string().trim().max(160).optional(),
  format: z.string().trim().max(40).optional(),
  file_size: z.string().trim().max(40).optional(),
});
const sampleDocPatchSchema = sampleDocFieldsSchema.partial();
const sampleDocId = (value: string): number | null => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};
app.get('/api/admin/sample-docs', auth, requirePerm('content.edit'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const rows = db.prepare(`${SAMPLE_DOC_ADMIN_SELECT} ORDER BY d.id`).all() as any[];
  res.json({ items: rows.map(mapSampleDoc) });
});
app.post('/api/admin/sample-docs', auth, requirePerm('content.edit'), upload.single('file'), async (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const p = sampleDocFieldsSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid', details: p.error.flatten() });
  const d = p.data;
  try {
    let mediaId: number | null = null;
    let format = d.format || '';
    let fileSize = d.file_size || '';
    const f = (req as any).file;
    if (f) {
      const stored = await storeSampleDocFile(f, req.user!.id);
      mediaId = stored.mediaId;
      if (!format) format = stored.format;
      if (!fileSize) fileSize = stored.fileSize;
    }
    const result = db.prepare('INSERT INTO sample_docs (title_ru, title_tj, title_en, category_ru, category_tj, category_en, format, file_size, file_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(d.title_ru, d.title_tj || null, d.title_en || null, d.category_ru || null, d.category_tj || null, d.category_en || null, format || null, fileSize || null, mediaId);
    audit(req.user!.id, 'create', 'sample_doc', Number(result.lastInsertRowid));
    const row = db.prepare(`${SAMPLE_DOC_ADMIN_SELECT} WHERE d.id=?`).get(result.lastInsertRowid) as any;
    res.status(201).json(mapSampleDoc(row));
  } catch (e: any) {
    const status = typeof e?.status === 'number' ? e.status : 400;
    res.status(status).json({ error: status === 415 ? 'Unsupported file type' : (e?.message || 'Upload failed') });
  }
});
const updateSampleDoc = async (req: Auth, res: express.Response) => {
  if (denyScoped(req, res)) return;
  const id = sampleDocId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid id' });
  const cur = db.prepare('SELECT * FROM sample_docs WHERE id=?').get(id) as any;
  if (!cur) return res.status(404).json({ error: 'Not found' });
  const p = sampleDocPatchSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid', details: p.error.flatten() });
  const d = p.data;
  try {
    let fileId: number | null = cur.file_id ?? null;
    let format = d.format !== undefined ? d.format : (cur.format || '');
    let fileSize = d.file_size !== undefined ? d.file_size : (cur.file_size || '');
    let replacedFile = false;
    const f = (req as any).file;
    if (f) {
      const stored = await storeSampleDocFile(f, req.user!.id);
      fileId = stored.mediaId;
      replacedFile = true;
      if (d.format === undefined || !format) format = stored.format;
      if (d.file_size === undefined || !fileSize) fileSize = stored.fileSize;
    }
    const pick = (key: 'title_ru' | 'title_tj' | 'title_en' | 'category_ru' | 'category_tj' | 'category_en' | 'format' | 'file_size', fallback: any) =>
      d[key] !== undefined ? ((d[key] as string) || null) : (fallback ?? null);
    db.prepare('UPDATE sample_docs SET title_ru=?, title_tj=?, title_en=?, category_ru=?, category_tj=?, category_en=?, format=?, file_size=?, file_id=? WHERE id=?')
      .run(
        pick('title_ru', cur.title_ru) || cur.title_ru,
        pick('title_tj', cur.title_tj), pick('title_en', cur.title_en),
        pick('category_ru', cur.category_ru), pick('category_tj', cur.category_tj), pick('category_en', cur.category_en),
        format || null, fileSize || null, fileId, id
      );
    if (replacedFile) removeSampleDocFile(cur.file_id);
    audit(req.user!.id, 'update', 'sample_doc', id);
    const row = db.prepare(`${SAMPLE_DOC_ADMIN_SELECT} WHERE d.id=?`).get(id) as any;
    res.json(mapSampleDoc(row));
  } catch (e: any) {
    const status = typeof e?.status === 'number' ? e.status : 400;
    res.status(status).json({ error: status === 415 ? 'Unsupported file type' : (e?.message || 'Update failed') });
  }
};
app.patch('/api/admin/sample-docs/:id', auth, requirePerm('content.edit'), upload.single('file'), updateSampleDoc);
app.put('/api/admin/sample-docs/:id', auth, requirePerm('content.edit'), upload.single('file'), updateSampleDoc);
app.delete('/api/admin/sample-docs/:id', auth, requirePerm('content.edit'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const id = sampleDocId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid id' });
  const cur = db.prepare('SELECT * FROM sample_docs WHERE id=?').get(id) as any;
  if (!cur) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM sample_docs WHERE id=?').run(id);
  removeSampleDocFile(cur.file_id);
  audit(req.user!.id, 'delete', 'sample_doc', id);
  res.json({ ok: true });
});
app.use('/api/admin/sample-docs', (err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err && typeof err.code === 'string' && err.code.startsWith('LIMIT_')) {
    return res.status(413).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 10 MB)' : 'Upload rejected' });
  }
  next(err);
});

// Versioning and Rollback (Admin)
app.get('/api/admin/content/:id/versions', auth, (req:Auth, res) => {
  if (denyScoped(req,res)) return;
  res.json(db.prepare('SELECT id, version_number, created_by, created_at, commit_message FROM content_versions WHERE content_id = ? ORDER BY version_number DESC').all(req.params.id));
});
// ── Historical personalities (heroes archive) — admin CRUD ────────────────
// The archive is editorial data: every row keeps its sources, the confidence
// level of the research and a note for anything that still needs checking.
const HERO_CATEGORIES = ['official-hero', 'statesman', 'scientist', 'writer', 'artist', 'military', 'other'];
const heroText = (max = 8000) => z.string().max(max).optional();
const heroPayload = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name_ru: z.string().min(2).max(160),
  name_tj: z.string().max(160).optional(),
  name_en: z.string().max(160).optional(),
  profession_ru: heroText(200), profession_tj: heroText(200), profession_en: heroText(200),
  category: z.string().max(64).optional(),
  is_official_hero: z.union([z.literal(0), z.literal(1)]).optional(),
  hero_decree_ru: heroText(2000), hero_decree_tj: heroText(2000), hero_decree_en: heroText(2000),
  birth_date: z.string().max(32).optional(),
  death_date: z.string().max(32).optional(),
  birth_place_ru: heroText(200), birth_place_tj: heroText(200), birth_place_en: heroText(200),
  portrait_url: z.string().max(500).optional(),
  bio_ru: heroText(8000), bio_tj: heroText(8000), bio_en: heroText(8000),
  education_ru: heroText(4000), education_tj: heroText(4000), education_en: heroText(4000),
  career_ru: heroText(4000), career_tj: heroText(4000), career_en: heroText(4000),
  achievements_ru: heroText(4000), achievements_tj: heroText(4000), achievements_en: heroText(4000),
  contribution_ru: heroText(4000), contribution_tj: heroText(4000), contribution_en: heroText(4000),
  awards_ru: heroText(4000), awards_tj: heroText(4000), awards_en: heroText(4000),
  timeline: z.string().max(12000).optional(),
  sources: z.string().max(12000).optional(),
  seo_title: z.string().max(300).optional(),
  seo_description: z.string().max(600).optional(),
  confidence: z.string().max(40).optional(),
  editorial_note: z.string().max(2000).optional(),
  status: z.string().max(20).optional(),
  published_at: z.string().max(32).optional(),
  sort_order: z.number().int().min(0).max(9999).optional(),
});
const HERO_FIELDS = Object.keys(heroPayload.shape);
app.get('/api/admin/heroes', auth, requirePerm('content.edit'), (_req:Auth,res) => {
  res.json(db.prepare('SELECT * FROM heroes ORDER BY sort_order, id').all());
});
app.post('/api/admin/heroes', auth, requirePerm('content.create'), (req:Auth,res) => {
  const p = heroPayload.safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: 'Invalid hero', details: p.error });
  const x: any = p.data;
  if (x.category && !HERO_CATEGORIES.includes(x.category)) return res.status(400).json({ error: 'Invalid category' });
  const cols = HERO_FIELDS.filter(k => x[k] !== undefined && x[k] !== null);
  const vals = cols.map(k => (x[k] === '' ? null : x[k]));
  const info = db.prepare(`INSERT INTO heroes(${cols.join(',')}) VALUES(${cols.map(() => '?').join(',')})`).run(...vals);
  audit(req.user!.id, 'create', 'hero', Number(info.lastInsertRowid));
  res.status(201).json({ id: info.lastInsertRowid });
});
app.patch('/api/admin/heroes/:id', auth, requirePerm('content.edit'), (req:Auth,res) => {
  const p = heroPayload.partial().safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: 'Invalid hero', details: p.error });
  const x: any = p.data;
  const row = db.prepare('SELECT id FROM heroes WHERE id=?').get(req.params.id) as any;
  if (!row) return res.status(404).json({ error: 'Not found' });
  const cols = HERO_FIELDS.filter(k => x[k] !== undefined);
  if (!cols.length) return res.status(400).json({ error: 'Nothing to update' });
  const vals = cols.map(k => (x[k] === '' ? null : x[k]));
  db.prepare(`UPDATE heroes SET ${cols.map(c => `${c}=?`).join(', ')}, updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(...vals, req.params.id);
  audit(req.user!.id, 'update', 'hero', Number(req.params.id));
  res.json({ ok: true });
});
app.delete('/api/admin/heroes/:id', auth, requirePerm('content.delete'), (req:Auth,res) => {
  const info = db.prepare('DELETE FROM heroes WHERE id=?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ error: 'Not found' });
  audit(req.user!.id, 'delete', 'hero', Number(req.params.id));
  res.sendStatus(204);
});

app.post('/api/admin/content/:id/versions', auth, requirePerm('content.edit'), (req:Auth, res) => {
  if (denyScoped(req,res)) return;
  const content = db.prepare('SELECT * FROM content WHERE id=?').get(req.params.id);
  if (!content) return res.status(404).json({error: 'Content not found'});
  const lastVer = db.prepare('SELECT MAX(version_number) as v FROM content_versions WHERE content_id=?').get(req.params.id) as {v:number};
  const nextVer = (lastVer.v || 0) + 1;
  db.prepare('INSERT INTO content_versions(content_id, version_number, snapshot_data, created_by, commit_message) VALUES(?,?,?,?,?)')
    .run(req.params.id, nextVer, JSON.stringify(content), req.user!.id, req.body.commit_message || `Version ${nextVer}`);
  res.status(201).json({version: nextVer});
});
app.post('/api/admin/content/:id/rollback', auth, (req:Auth, res) => {
  if (denyScoped(req,res)) return;
  const version = db.prepare('SELECT snapshot_data FROM content_versions WHERE content_id=? AND version_number=?').get(req.params.id, req.body.version_number) as {snapshot_data:string};
  if (!version) return res.status(404).json({error: 'Version not found'});
  const snap = JSON.parse(version.snapshot_data);
  // CMS-01: rolling back to a published snapshot republishes → needs publish perm.
  const role = (req as any).scoped?.role;
  const needPublish = snap.status === 'published' || snap.status === 'scheduled';
  if (needPublish && !hasPerm(role, 'content.publish')) return res.status(403).json({error:'Forbidden: rollback to published version requires publish permission'});
  if (!needPublish && !hasPerm(role, 'content.edit')) return res.status(403).json({error:'Forbidden'});
  db.prepare('UPDATE content SET title_ru=?, title_tj=?, title_en=?, body_ru=?, body_tj=?, body_en=?, excerpt_ru=?, excerpt_tj=?, excerpt_en=?, cover_image_id=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(snap.title_ru, snap.title_tj, snap.title_en, sanitizeRichOrNull(snap.body_ru), sanitizeRichOrNull(snap.body_tj), sanitizeRichOrNull(snap.body_en), snap.excerpt_ru, snap.excerpt_tj, snap.excerpt_en, snap.cover_image_id, snap.status, req.params.id);
  audit(req.user!.id, 'rollback', 'content', Number(req.params.id));
  res.json({success: true});
});

// State Duty Endpoints
app.get('/api/duty/config', cache(60), (_req, res) => {
  const categories = db.prepare('SELECT * FROM duty_categories').all();
  const rules = db.prepare('SELECT * FROM duty_rules').all();
  const exemptions = db.prepare('SELECT * FROM duty_exemptions WHERE active=1').all();
  res.json({ categories, rules, exemptions });
});
app.post('/api/duty/history', dutyLimiter(), (req, res) => {
  const p = z.object({ categoryId: z.number(), amountInput: z.number().nullable(), resultAmount: z.number(), resultCurrency: z.string() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid payload' });
  const row = db.prepare('INSERT INTO duty_history (category_id, amount_input, result_amount, result_currency, user_id) VALUES (?, ?, ?, ?, ?)').run(p.data.categoryId, p.data.amountInput, p.data.resultAmount, p.data.resultCurrency, null);
  res.status(201).json({ id: row.lastInsertRowid });
});

// ── SITE_CMS_AND_LIVE_VISUAL_EDITOR ────────────────────────────────────
// Public: useful sites (published only) + marquee + site sections + design
app.get('/api/useful-sites', (_req, res) => { res.set('Cache-Control', 'no-store');
  res.json(db.prepare("SELECT * FROM useful_sites WHERE status='published' ORDER BY sort_order, id").all());
});
app.get('/api/marquee-config', (_req, res) => { res.set('Cache-Control', 'no-store');
  const cfg = db.prepare('SELECT * FROM site_marquee_config WHERE id=1').get() as any;
  res.json(cfg || { speed:36, direction:'left', autoplay:1, pause_on_hover:1, pause_on_focus:1, logo_size:84, gap:12 });
});
app.get('/api/site-sections', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(db.prepare(`SELECT * FROM site_sections WHERE status='published' AND visible=1 ORDER BY sort_order, id`).all());
});
app.get('/api/sync', (_req: Request, res: Response) => {
  // Sync epoch: increments on any admin write (POST/PUT/DELETE/PATCH) across
  // all admin panels. Public pages poll this to detect changes and refetch
  // admin-managed data (news, courts, leadership, etc.).
  const row = db.prepare("SELECT value FROM meta WHERE key='sync_epoch'").get() as any;
  res.json({ epoch: row ? Number(row.value) : 0 });
});

app.get('/api/design-settings', (_req, res) => {
  // no-store on purpose: this payload IS the published Theme Configuration.
  // A cached copy here means "Save + Publish + reload" shows the previous
  // theme for up to a minute, which reads as "my save did not work".
  res.set('Cache-Control', 'no-store');
  const rows = db.prepare('SELECT key, published_value as value FROM site_design_settings').all() as any[];
  const out: Record<string,string> = {}; rows.forEach(r=> out[r.key]=r.value); res.json(out);
});
// Admin: useful sites CRUD + marquee
app.get('/api/admin/useful-sites', auth, (req:Auth,res)=>{ if(denyScoped(req,res)) return; res.json(db.prepare('SELECT * FROM useful_sites ORDER BY sort_order, id').all()); });
app.post('/api/admin/useful-sites', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const p=z.object({url:z.string().url(), label_ru:z.string().min(1), label_tj:z.string().optional(), label_en:z.string().optional(), image:z.string().optional(), icon:z.string().optional(), category:z.string().optional(), language:z.string().optional(), status:z.enum(['draft','published','archived']).optional(), sort_order:z.number().optional()}).safeParse(req.body);
  if(!p.success) return res.status(400).json({error:'Invalid', details:p.error.flatten()});
  const d=p.data; const r=db.prepare("INSERT INTO useful_sites(url,label_ru,label_tj,label_en,image,icon,category,language,status,sort_order,published_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,datetime('now'),datetime('now'))").run(d.url,d.label_ru,d.label_tj||d.label_ru,d.label_en||d.label_ru,d.image||null,d.icon||null,d.category||'useful',d.language||'ru',d.status||'draft',d.sort_order ?? 999);
  audit(req.user!.id,'create','useful_site',Number(r.lastInsertRowid)); res.status(201).json({id:r.lastInsertRowid});
});
app.put('/api/admin/useful-sites/:id', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const p=z.object({url:z.string().url().optional(), label_ru:z.string().optional(), label_tj:z.string().optional(), label_en:z.string().optional(), image:z.string().optional().nullable(), icon:z.string().optional().nullable(), category:z.string().optional(), language:z.string().optional(), status:z.enum(['draft','published','archived']).optional(), sort_order:z.number().optional()}).safeParse(req.body);
  if(!p.success) return res.status(400).json({error:'Invalid'});
  const cur=db.prepare('SELECT * FROM useful_sites WHERE id=?').get(req.params.id) as any; if(!cur) return res.status(404).json({error:'Not found'});
  const d={...cur, ...p.data, updated_at: new Date().toISOString() } as any;
  db.prepare("UPDATE useful_sites SET url=?, label_ru=?, label_tj=?, label_en=?, image=?, icon=?, category=?, language=?, status=?, sort_order=?, updated_at=datetime('now'), published_at=CASE WHEN ?='published' THEN COALESCE(published_at, datetime('now')) ELSE published_at END WHERE id=?")
    .run(d.url,d.label_ru,d.label_tj,d.label_en,d.image,d.icon,d.category,d.language,d.status,d.sort_order,d.status,req.params.id);
  audit(req.user!.id,'update','useful_site',Number(req.params.id)); res.json({ok:true});
});
app.delete('/api/admin/useful-sites/:id', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const cur=db.prepare('SELECT * FROM useful_sites WHERE id=?').get(req.params.id) as any; if(!cur) return res.status(404).json({error:'Not found'});
  // safety: don't allow delete without confirm? Require query confirm=1
  db.prepare('DELETE FROM useful_sites WHERE id=?').run(req.params.id); audit(req.user!.id,'delete','useful_site',Number(req.params.id)); res.json({ok:true});
});
app.post('/api/admin/useful-sites/reorder', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const p=z.object({order: z.array(z.number())}).safeParse(req.body); if(!p.success) return res.status(400).json({error:'Invalid order'});
  const upd=db.prepare('UPDATE useful_sites SET sort_order=? WHERE id=?');
  p.data.order.forEach((id, idx)=> upd.run(idx, id)); audit(req.user!.id,'reorder','useful_site',0); res.json({ok:true});
});
app.post('/api/admin/useful-sites/:id/duplicate', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const cur=db.prepare('SELECT * FROM useful_sites WHERE id=?').get(req.params.id) as any; if(!cur) return res.status(404).json({error:'Not found'});
  const r=db.prepare("INSERT INTO useful_sites(url,label_ru,label_tj,label_en,image,icon,category,language,status,sort_order,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,datetime('now'))")
    .run(cur.url, cur.label_ru+' (копия)', cur.label_tj, cur.label_en, cur.image, cur.icon, cur.category, cur.language, 'draft', 999);
  audit(req.user!.id,'duplicate','useful_site',Number(r.lastInsertRowid)); res.status(201).json({id:r.lastInsertRowid});
});
app.get('/api/admin/marquee-config', auth, (req:Auth,res)=>{ if(denyScoped(req,res)) return; res.json(db.prepare('SELECT * FROM site_marquee_config WHERE id=1').get()); });
app.post('/api/admin/marquee-config', auth, requirePerm('settings.manage'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const p=z.object({speed:z.number().min(5).max(120), direction:z.enum(['left','right']), autoplay:z.boolean(), pause_on_hover:z.boolean(), pause_on_focus:z.boolean(), logo_size:z.number().min(40).max(200), gap:z.number().min(4).max(48)}).safeParse(req.body);
  if(!p.success) return res.status(400).json({error:'Invalid', details:p.error.flatten()});
  const d=p.data;
  db.prepare("UPDATE site_marquee_config SET speed=?, direction=?, autoplay=?, pause_on_hover=?, pause_on_focus=?, logo_size=?, gap=?, updated_at=datetime('now') WHERE id=1")
    .run(d.speed, d.direction, d.autoplay?1:0, d.pause_on_hover?1:0, d.pause_on_focus?1:0, d.logo_size, d.gap);
  // version snapshot for draft/publish audit
  const snap=JSON.stringify(db.prepare('SELECT * FROM site_marquee_config WHERE id=1').get());
  db.prepare('INSERT INTO site_versions(snapshot_data, author_id, author_name, commit_message, type) VALUES(?,?,?,?,?)').run(snap, req.user!.id, req.user!.name||req.user!.email, `marquee ${d.speed}s ${d.direction}`, 'marquee');
  audit(req.user!.id,'update','marquee_config',1); res.json({ok:true});
});
// Site sections (visual builder)
app.get('/api/admin/site-sections', auth, (req:Auth,res)=>{ if(denyScoped(req,res)) return; res.json(db.prepare('SELECT * FROM site_sections ORDER BY sort_order, id').all()); });
app.post('/api/admin/site-sections', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const p=z.object({key:z.string().min(1), title_ru:z.string().optional(), title_tj:z.string().optional(), title_en:z.string().optional(), subtitle_ru:z.string().optional(), subtitle_tj:z.string().optional(), subtitle_en:z.string().optional(), description_ru:z.string().optional(), description_tj:z.string().optional(), description_en:z.string().optional(), image:z.string().optional().nullable(), icon:z.string().optional().nullable(), link:z.string().optional().nullable(), category:z.string().optional(), language:z.string().optional(), status:z.enum(['draft','published','archived']).optional(), sort_order:z.number().optional(), visible:z.boolean().optional(), settings:z.any().optional()}).safeParse(req.body);
  if(!p.success) return res.status(400).json({error:'Invalid', details:p.error.flatten()});
  const d=p.data; const id=d.key + '_' + Date.now();
  db.prepare("INSERT INTO site_sections(id, key, title_ru, title_tj, title_en, subtitle_ru, subtitle_tj, subtitle_en, description_ru, description_tj, description_en, image, icon, link, category, language, status, sort_order, visible, settings, published_at, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'))")
    .run(id, d.key, d.title_ru||null, d.title_tj||null, d.title_en||null, d.subtitle_ru||null, d.subtitle_tj||null, d.subtitle_en||null, d.description_ru||null, d.description_tj||null, d.description_en||null, d.image||null, d.icon||null, d.link||null, d.category||'Главная страница', d.language||'ru', d.status||'draft', d.sort_order??99, d.visible?1:1, JSON.stringify(d.settings||{}), d.status==='published'? new Date().toISOString(): null);
  audit(req.user!.id,'create','site_section',0); res.status(201).json({id});
});
app.put('/api/admin/site-sections/:id', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const cur=db.prepare('SELECT * FROM site_sections WHERE id=?').get(req.params.id) as any; if(!cur) return res.status(404).json({error:'Not found'});
  const p=z.object({title_ru:z.string().optional(), title_tj:z.string().optional(), title_en:z.string().optional(), subtitle_ru:z.string().optional(), subtitle_tj:z.string().optional(), subtitle_en:z.string().optional(), description_ru:z.string().optional(), description_tj:z.string().optional(), description_en:z.string().optional(), image:z.string().optional().nullable(), icon:z.string().optional().nullable(), link:z.string().optional().nullable(), category:z.string().optional(), language:z.string().optional(), status:z.enum(['draft','published','archived']).optional(), sort_order:z.number().optional(), visible:z.boolean().optional(), settings:z.any().optional()}).safeParse(req.body);
  if(!p.success) return res.status(400).json({error:'Invalid'});
  const d={...cur, ...p.data} as any;
  db.prepare("UPDATE site_sections SET title_ru=?, title_tj=?, title_en=?, subtitle_ru=?, subtitle_tj=?, subtitle_en=?, description_ru=?, description_tj=?, description_en=?, image=?, icon=?, link=?, category=?, language=?, status=?, sort_order=?, visible=?, settings=?, updated_at=datetime('now'), published_at=CASE WHEN ?='published' THEN COALESCE(published_at, datetime('now')) ELSE published_at END WHERE id=?")
    .run(d.title_ru,d.title_tj,d.title_en,d.subtitle_ru,d.subtitle_tj,d.subtitle_en,d.description_ru,d.description_tj,d.description_en,d.image,d.icon,d.link,d.category,d.language,d.status,d.sort_order, d.visible?1:0, JSON.stringify(d.settings||{}), d.status, req.params.id);
  audit(req.user!.id,'update','site_section',0); res.json({ok:true});
});
app.delete('/api/admin/site-sections/:id', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const cur=db.prepare('SELECT * FROM site_sections WHERE id=?').get(req.params.id) as any; if(!cur) return res.status(404).json({error:'Not found'});
  // critical system components guard
  if(['hero','footer'].includes(cur.key)) return res.status(400).json({error:'Cannot delete critical system component without confirmation: hero/footer'});
  db.prepare('DELETE FROM site_sections WHERE id=?').run(req.params.id); audit(req.user!.id,'delete','site_section',0); res.json({ok:true});
});
app.post('/api/admin/site-sections/reorder', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const p=z.object({order: z.array(z.string())}).safeParse(req.body); if(!p.success) return res.status(400).json({error:'Invalid'});
  const upd=db.prepare('UPDATE site_sections SET sort_order=? WHERE id=?'); p.data.order.forEach((id, idx)=> upd.run(idx, id)); audit(req.user!.id,'reorder','site_section',0); res.json({ok:true});
});
app.post('/api/admin/site-sections/:id/duplicate', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const cur=db.prepare('SELECT * FROM site_sections WHERE id=?').get(req.params.id) as any; if(!cur) return res.status(404).json({error:'Not found'});
  const nid=cur.key+'_'+Date.now();
  db.prepare('INSERT INTO site_sections(id, key, title_ru, title_tj, title_en, subtitle_ru, subtitle_tj, subtitle_en, description_ru, description_tj, description_en, image, icon, link, category, language, status, sort_order, visible, settings, published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(nid, cur.key, cur.title_ru, cur.title_tj, cur.title_en, cur.subtitle_ru, cur.subtitle_tj, cur.subtitle_en, cur.description_ru, cur.description_tj, cur.description_en, cur.image, cur.icon, cur.link, cur.category, cur.language, 'draft', 999, cur.visible, cur.settings, null);
  audit(req.user!.id,'duplicate','site_section',0); res.status(201).json({id:nid});
});
// Design settings (global glass)
app.get('/api/admin/design-settings', auth, (req:Auth,res)=>{ if(denyScoped(req,res)) return; res.json(db.prepare('SELECT key, draft_value, published_value FROM site_design_settings').all()); });
app.post('/api/admin/design-settings', auth, requirePerm('settings.manage'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  // Batch form: the theme is one configuration, so it is written as one value.
  // Accepting a single key/value keeps every existing caller working.
  const p = z.union([
    z.object({ keys: z.array(z.object({ key: z.string().min(1).max(64), value: z.string().max(8000) })).min(1).max(64) }),
    z.object({ key: z.string().min(1).max(64), value: z.string().max(8000) }),
  ]).safeParse(req.body);
  if(!p.success) return res.status(400).json({error:'Invalid'});

  const rows = 'keys' in p.data ? p.data.keys : [{ key: p.data.key, value: p.data.value }];

  /* Draft only, for brand-new keys too — including the two theme rows.
     The publish gate has to mean the same thing for every key: nothing
     reaches the public endpoint until POST /api/admin/site/publish copies
     draft -> published. Inserting published_value here made the FIRST save
     of a new key go live immediately while every later save waited, so the
     same control behaved differently depending on whether it existed yet.
     Existing published values are never touched: the DO UPDATE branch only
     rewrites draft_value. */
  const stmt = db.prepare(`INSERT INTO site_design_settings(key, draft_value, published_value)
    VALUES(?,?,?)
    ON CONFLICT(key) DO UPDATE SET draft_value=excluded.draft_value, updated_at=datetime('now')`);

  for (const row of rows) {
    stmt.run(row.key, row.value, null);
  }
  audit(req.user!.id,'update','design_setting',rows.length); res.json({ok:true, count: rows.length});
});
// Draft / Publish / Versions
app.post('/api/admin/site/publish', auth, requirePerm('content.publish'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  // publish: copy draft to published for design_settings and site_sections where status=draft -> published?
  // For simplicity, publish means snapshot current draft as published and version
  const draftSections=db.prepare('SELECT * FROM site_sections').all();
  const designRows=db.prepare('SELECT * FROM site_design_settings').all();
  const payload=JSON.stringify({sections:draftSections, design:designRows, marquee: db.prepare('SELECT * FROM site_marquee_config WHERE id=1').get()});
  // mark site_sections draft -> published if they were draft and visible
  // design: copy draft to published. COALESCE keeps a published value that
  // has no draft (possible for rows seeded by older versions) instead of
  // nulling it out on publish.
  db.prepare("UPDATE site_design_settings SET published_value=COALESCE(draft_value, published_value), updated_at=datetime('now')").run();
  db.prepare("UPDATE site_sections SET status='published', published_at=COALESCE(published_at, datetime('now')), updated_at=datetime('now')").run();
  db.prepare('INSERT INTO site_versions(snapshot_data, author_id, author_name, commit_message, type) VALUES(?,?,?,?,?)').run(payload, req.user!.id, req.user!.name||req.user!.email, req.body.message||'Publish site', 'publish');
  audit(req.user!.id,'publish','site_builder',0); res.json({ok:true});
});
app.post('/api/admin/site/save-draft', auth, requirePerm('content.edit'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const payload=JSON.stringify(req.body.snapshot||{});
  db.prepare('INSERT INTO site_versions(snapshot_data, author_id, author_name, commit_message, type) VALUES(?,?,?,?,?)').run(payload, req.user!.id, req.user!.name||req.user!.email, req.body.message||'Save draft', 'draft');
  audit(req.user!.id,'save_draft','site_builder',0); res.json({ok:true});
});
app.get('/api/admin/site-versions', auth, (req:Auth,res)=>{ if(denyScoped(req,res)) return; res.json(db.prepare('SELECT id, author_name, created_at, commit_message, type FROM site_versions ORDER BY id DESC LIMIT 50').all()); });
app.post('/api/admin/site-versions/:id/rollback', auth, requirePerm('content.publish'), (req:Auth,res)=>{
  if(denyScoped(req,res)) return;
  const ver=db.prepare('SELECT * FROM site_versions WHERE id=?').get(req.params.id) as any; if(!ver) return res.status(404).json({error:'Not found'});
  // rollback: restore snapshot as draft
  try{
    const snap=JSON.parse(ver.snapshot_data);
    if(snap.sections){
      // naive: delete and reinsert sections
      db.exec('DELETE FROM site_sections');
      const ins=db.prepare('INSERT INTO site_sections(id, key, title_ru, title_tj, title_en, subtitle_ru, subtitle_tj, subtitle_en, description_ru, description_tj, description_en, image, icon, link, category, language, status, sort_order, visible, settings) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
      for(const s of snap.sections) ins.run(s.id, s.key, s.title_ru, s.title_tj, s.title_en, s.subtitle_ru, s.subtitle_tj, s.subtitle_en, s.description_ru, s.description_tj, s.description_en, s.image, s.icon, s.link, s.category, s.language, s.status, s.sort_order, s.visible, s.settings);
    }
    if(snap.design){
      for(const d of snap.design) db.prepare('INSERT OR REPLACE INTO site_design_settings(key, draft_value, published_value) VALUES(?,?,?)').run(d.key, d.draft_value, d.published_value);
    }
  }catch(e){ return res.status(400).json({error:'Invalid snapshot'}); }
  db.prepare('INSERT INTO site_versions(snapshot_data, author_id, author_name, commit_message, type) VALUES(?,?,?,?,?)').run(ver.snapshot_data, req.user!.id, req.user!.name||req.user!.email, `Rollback to #${ver.id}`, 'rollback');
  audit(req.user!.id,'rollback','site_builder',Number(req.params.id)); res.json({ok:true});
});

// ──────────────────────────────────────────────────────────────
// 3D SLIDER (PUBLIC & ADMIN ENDPOINTS)
// ──────────────────────────────────────────────────────────────
// DEFAULT_SLIDER_3D_CONFIG comes from src/types/slider3d.ts so the public
// component, the admin and the API share one set of defaults.
function getSlider3DConfig(): any {
  try {
    const row = db.prepare("SELECT value FROM settings WHERE key='slider_3d_config'").get() as any;
    if (row && row.value) {
      return { ...DEFAULT_SLIDER_3D_CONFIG, ...JSON.parse(row.value) };
    }
  } catch (e) {}
  return { ...DEFAULT_SLIDER_3D_CONFIG };
}

function mapDbSlideToFrontend(r: any) {
  return {
    id: r.id,
    titleTj: r.title_tj || '',
    titleRu: r.title_ru || '',
    titleEn: r.title_en || r.title_ru || '',
    summaryTj: r.summary_tj || '',
    summaryRu: r.summary_ru || '',
    summaryEn: r.summary_en || r.summary_ru || '',
    categoryTj: r.category_tj || 'ХАБАРҲОИ СУДИ ОЛӢ',
    categoryRu: r.category_ru || 'НОВОСТИ ВЕРХОВНОГО СУДА',
    categoryEn: r.category_en || 'SUPREME COURT NEWS',
    imageUrl: r.image_url || '/supreme-court-night.jpg',
    linkUrl: r.link_url || undefined,
    dateText: r.date_text || '2026',
    sortOrder: Number(r.sort_order ?? 0),
    isActive: r.is_active === 1 || r.is_active === true,
  };
}

function mapNewsItemToSlide(item: any) {
  return {
    id: 'news-' + item.id,
    // Shared with the admin import: gallery photo first, dd.mm.yyyy date,
    // keyword-derived category and a readable, HTML-free summary.
    ...mapNewsToSlideData(item),
    sortOrder: 0,
    isActive: true,
  };
}

// `featured` exists only in the historical schema; older databases were
// created before the column, so the featured branch must degrade to "latest"
// instead of throwing "no such column" and taking the endpoint down.
const contentHasFeaturedColumn = (() => {
  try {
    return (db.prepare('PRAGMA table_info(content)').all() as any[]).some((c) => c.name === 'featured');
  } catch {
    return false;
  }
})();

// Public API
app.get('/api/slider-3d', cache(15), (req, res) => {
  const config = getSlider3DConfig();
  const region = (req.query.region as string) || '';
  // ?court=<siteId> is a strict per-court scope: only that court's curated
  // slides and news, with no national/Supreme Court fallback.
  const court = (req.query.court as string) || '';
  const maxSlides = Math.max(1, Math.min(30, Number(config.maxSlides) || 10));
  const newsOrder =
    config.sourceMode === 'featured' && contentHasFeaturedColumn
      ? ' ORDER BY CASE WHEN featured=1 THEN 0 ELSE 1 END, published_at DESC LIMIT ?'
      : ' ORDER BY published_at DESC LIMIT ?';

  const loadNews = (limit: number): any[] => {
    let sql = "SELECT * FROM content WHERE type='news' AND status='published' AND deleted_at IS NULL";
    const params: any[] = [];
    if (court) { sql += ' AND court=?'; params.push(court); }
    else if (region) { sql += ' AND region=?'; params.push(region); }
    sql += newsOrder;
    params.push(limit);
    let rows = db.prepare(sql).all(...params) as any[];

    // Court pages pass a local id (dushanbe_rrp, sugd, …). National news is
    // stored without that id, so a regional filter would empty the carousel.
    // Fall back to the latest national publications instead. Court-scoped
    // requests (?court=) never fall back: a court's carousel is its own.
    if (rows.length === 0 && region && !court) {
      rows = db.prepare(
        "SELECT * FROM content WHERE type='news' AND status='published' AND deleted_at IS NULL ORDER BY published_at DESC LIMIT ?"
      ).all(limit) as any[];
    }
    return rows;
  };

  const customSlides = () =>
    (court
      ? (db.prepare('SELECT * FROM slider_3d_slides WHERE court=? AND is_active=1 ORDER BY sort_order ASC, id ASC LIMIT ?').all(court, maxSlides) as any[])
      : (db.prepare('SELECT * FROM slider_3d_slides WHERE is_active=1 ORDER BY sort_order ASC, id ASC LIMIT ?').all(maxSlides) as any[])
    ).map(mapDbSlideToFrontend);

  let slides: any[] = [];

  if (config.sourceMode === 'custom') {
    slides = customSlides();
  } else if (config.sourceMode === 'news' || config.sourceMode === 'featured') {
    slides = loadNews(maxSlides).map(mapNewsItemToSlide);
  } else {
    // Hybrid: curated slides first, then fresh news. Deduplicate by link so a
    // news item that is already curated does not appear twice in the carousel.
    slides = customSlides();
    const seen = new Set(slides.map((slide) => slide.linkUrl).filter(Boolean));
    if (slides.length < maxSlides) {
      for (const item of loadNews(Math.min(50, maxSlides + 10))) {
        const slide = mapNewsItemToSlide(item);
        if (slide.linkUrl && seen.has(slide.linkUrl)) continue;
        slides.push(slide);
        if (slide.linkUrl) seen.add(slide.linkUrl);
        if (slides.length >= maxSlides) break;
      }
    }
  }

  // No silent fallback to inactive rows: an empty carousel keeps the client's
  // bundled defaults instead of resurrecting slides the editor switched off.
  res.json({ config, slides });
});

// Admin API
app.get('/api/admin/slider-3d', auth, (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const config = getSlider3DConfig();
  const slides = (db.prepare('SELECT * FROM slider_3d_slides ORDER BY sort_order ASC, id ASC').all() as any[]).map(mapDbSlideToFrontend);
  // content has no `cover_image`/`category` column — cover comes from media
  // (same join as the public news list), so a bare cover_image broke this
  // endpoint with 500 since v2.9.6. `category` is intentionally omitted;
  // the admin UI falls back to 'НОВОСТЬ' when it is absent.
  // `gallery` and `keywords` feed the same cover/category rules the public
  // carousel uses, so an imported slide looks identical to the automatic one.
  const recentNews = db.prepare("SELECT c.id, c.slug, c.title_ru, c.title_tj, c.title_en, c.excerpt_ru, c.excerpt_tj, c.excerpt_en, c.keywords, c.gallery, m.filename as cover_image, c.published_at FROM content c LEFT JOIN media m ON c.cover_image_id = m.id WHERE c.type='news' AND c.status='published' AND c.deleted_at IS NULL ORDER BY c.published_at DESC LIMIT 20").all();
  res.json({ config, slides, recentNews });
});

app.post('/api/admin/slider-3d/config', auth, requirePerm('settings.manage'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const config = req.body || {};
  db.prepare("INSERT INTO settings(\"key\", \"value\") VALUES('slider_3d_config', ?) ON CONFLICT(\"key\") DO UPDATE SET \"value\"=excluded.\"value\"").run(JSON.stringify(config));
  audit(req.user!.id, 'update', 'slider_3d_config', 0);
  res.json({ ok: true, config });
});

app.post('/api/admin/slider-3d/slides', auth, requirePerm('content.edit'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const p = z.object({
    titleTj: z.string().min(1),
    titleRu: z.string().min(1),
    titleEn: z.string().optional(),
    summaryTj: z.string().optional(),
    summaryRu: z.string().optional(),
    summaryEn: z.string().optional(),
    categoryTj: z.string().optional(),
    categoryRu: z.string().optional(),
    categoryEn: z.string().optional(),
    imageUrl: z.string().min(1),
    linkUrl: z.string().optional().nullable(),
    dateText: z.string().optional(),
    sortOrder: z.number().optional(),
    isActive: z.union([z.boolean(), z.number()]).optional(),
  }).safeParse(req.body);

  if (!p.success) return res.status(400).json({ error: 'Invalid slide data', details: p.error.flatten() });
  const d = p.data;
  const r = db.prepare(`
    INSERT INTO slider_3d_slides (
      title_tj, title_ru, title_en, summary_tj, summary_ru, summary_en,
      category_tj, category_ru, category_en, image_url, link_url, date_text, sort_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    d.titleTj,
    d.titleRu,
    d.titleEn || null,
    d.summaryTj || '',
    d.summaryRu || '',
    d.summaryEn || null,
    d.categoryTj || 'ХАБАРҲОИ СУДИ ОЛӢ',
    d.categoryRu || 'НОВОСТИ ВЕРХОВНОГО СУДА',
    d.categoryEn || 'SUPREME COURT NEWS',
    d.imageUrl,
    d.linkUrl || null,
    d.dateText || new Date().toLocaleDateString(),
    d.sortOrder ?? 99,
    d.isActive ? 1 : 0
  );

  audit(req.user!.id, 'create', 'slider_3d_slide', Number(r.lastInsertRowid));
  res.status(201).json({ id: r.lastInsertRowid, ok: true });
});

app.put('/api/admin/slider-3d/slides/:id', auth, requirePerm('content.edit'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const cur = db.prepare('SELECT * FROM slider_3d_slides WHERE id=?').get(req.params.id) as any;
  if (!cur) return res.status(404).json({ error: 'Slide not found' });

  const p = z.object({
    titleTj: z.string().optional(),
    titleRu: z.string().optional(),
    titleEn: z.string().optional(),
    summaryTj: z.string().optional(),
    summaryRu: z.string().optional(),
    summaryEn: z.string().optional(),
    categoryTj: z.string().optional(),
    categoryRu: z.string().optional(),
    categoryEn: z.string().optional(),
    imageUrl: z.string().optional(),
    linkUrl: z.string().optional().nullable(),
    dateText: z.string().optional(),
    sortOrder: z.number().optional(),
    isActive: z.union([z.boolean(), z.number()]).optional(),
  }).safeParse(req.body);

  if (!p.success) return res.status(400).json({ error: 'Invalid update', details: p.error.flatten() });
  const d = p.data;

  db.prepare(`
    UPDATE slider_3d_slides SET
      title_tj = COALESCE(?, title_tj),
      title_ru = COALESCE(?, title_ru),
      title_en = COALESCE(?, title_en),
      summary_tj = COALESCE(?, summary_tj),
      summary_ru = COALESCE(?, summary_ru),
      summary_en = COALESCE(?, summary_en),
      category_tj = COALESCE(?, category_tj),
      category_ru = COALESCE(?, category_ru),
      category_en = COALESCE(?, category_en),
      image_url = COALESCE(?, image_url),
      link_url = ?,
      date_text = COALESCE(?, date_text),
      sort_order = COALESCE(?, sort_order),
      is_active = COALESCE(?, is_active),
      updated_at = datetime('now')
    WHERE id=?
  `).run(
    d.titleTj ?? null,
    d.titleRu ?? null,
    d.titleEn ?? null,
    d.summaryTj ?? null,
    d.summaryRu ?? null,
    d.summaryEn ?? null,
    d.categoryTj ?? null,
    d.categoryRu ?? null,
    d.categoryEn ?? null,
    d.imageUrl ?? null,
    d.linkUrl !== undefined ? d.linkUrl : cur.link_url,
    d.dateText ?? null,
    d.sortOrder ?? null,
    d.isActive !== undefined ? (d.isActive ? 1 : 0) : cur.is_active,
    req.params.id
  );

  audit(req.user!.id, 'update', 'slider_3d_slide', Number(req.params.id));
  res.json({ ok: true });
});

app.delete('/api/admin/slider-3d/slides/:id', auth, requirePerm('content.edit'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const cur = db.prepare('SELECT * FROM slider_3d_slides WHERE id=?').get(req.params.id) as any;
  if (!cur) return res.status(404).json({ error: 'Slide not found' });

  db.prepare('DELETE FROM slider_3d_slides WHERE id=?').run(req.params.id);
  audit(req.user!.id, 'delete', 'slider_3d_slide', Number(req.params.id));
  res.json({ ok: true });
});

app.post('/api/admin/slider-3d/slides/reorder', auth, requirePerm('content.edit'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  const p = z.object({ order: z.array(z.union([z.number(), z.string()])) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid order list' });

  const upd = db.prepare('UPDATE slider_3d_slides SET sort_order=? WHERE id=?');
  p.data.order.forEach((id, idx) => {
    upd.run(idx + 1, Number(id));
  });

  audit(req.user!.id, 'reorder', 'slider_3d_slides', 0);
  res.json({ ok: true });
});

app.post('/api/admin/slider-3d/reset', auth, requirePerm('settings.manage'), (req: Auth, res) => {
  if (denyScoped(req, res)) return;
  db.prepare("DELETE FROM settings WHERE key='slider_3d_config'").run();
  db.exec('DELETE FROM slider_3d_slides');
  const insSlide = db.prepare(`
    INSERT INTO slider_3d_slides (
      title_tj, title_ru, title_en, summary_tj, summary_ru, summary_en,
      category_tj, category_ru, category_en, image_url, link_url, date_text, sort_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insSlide.run('Тартиби қабули муроҷиатҳои шаҳрвандон дар шакли электронӣ тавассути сомонаи суд.тҷ', 'Порядок приёма обращений граждан в электронной форме через единый портал sud.tj', 'Procedure for Receiving Citizen Appeals Electronically via sud.tj Portal', 'Суди Олии Ҷумҳурии Тоҷикистон дастури навро оид ба пешниҳоди аризаҳои электронӣ ва бақайдгирии фаврӣ нашр намуд.', 'Верховный суд Республики Таджикистан опубликовал обновленный регламент подачи электронных исковых заявлений.', 'The Supreme Court published updated guidelines on electronic court claim submissions and instant digital registration.', 'СУДИ ЭЛЕКТРОНӢ', 'ЭЛЕКТРОННЫЙ СУД', 'E-JUSTICE', '/supreme-court-night.jpg', '/appeals', '18.08.2026', 1, 1);
  insSlide.run('Ҷаласаи Пленуми Суди Олии Ҷумҳурии Тоҷикистон оид ба ҷамъбасти амалияи судӣ', 'Заседание Пленума Верховного суда Республики Таджикистан по обобщению судебной практики', 'Plenum Session of the Supreme Court on Summary of Judicial Practice', 'Дар ҷаласа натиҷаҳои ҷамъбасти амалияи судӣ оид ба татбиқи меъёрҳои қонунгузории оилавӣ ва манзилӣ баррасӣ гардиданд.', 'Рассмотрены итоги обобщения судебной практики по применению норм семейного и жилищного законодательства.', 'The session reviewed the consolidation of judicial practice regarding family and housing legislation standards.', 'ПЛЕНУМИ СУДИ ОЛӢ', 'ПЛЕНУМ ВЕРХОВНОГО СУДА', 'SUPREME COURT PLENUM', '/supreme-court-day.jpg', '/acts', '15.08.2026', 2, 1);
  insSlide.run('Баррасии масъалаҳои дастрасии шахсони дорои маъюбият ба адолати судӣ ва инфрасохтори рақамӣ', 'Обеспечение доступности правосудия для лиц с инвалидностью и цифровая инфраструктура', 'Ensuring Equal Access to Justice for Persons with Disabilities and Digital Infrastructure', 'Ҷорӣ намудани воситаҳои рақамӣ ва интерфейсҳои мутобиқшуда дар биноҳои судҳо ва сомонаҳои расмӣ баррасӣ шуд.', 'Внедрение цифровых инструментов и адаптивных интерфейсов в зданиях судов и на веб-порталах республики.', 'Implementation of accessible digital portals and assistive judicial technologies across court branches.', 'ДАСТРАСИИ СУДӢ', 'ДОСТУПНОСТЬ ПРАВОСУДИЯ', 'ACCESS TO JUSTICE', '/themis-background.jpg', '/news', '14.08.2026', 3, 1);
  insSlide.run('Нашри шумораи нави нашрияи расмии Суди Олии ҶТ таҳти унвони «Мизони Қонун»', 'Выпуск официального издания Верховного суда «Мизони Қонун»', 'Release of Supreme Court Official Journal "Mizoni Qonun"', 'Дар нашри нав мақолаҳои таҳлилии судяҳо, шарҳҳои амалияи кассатсионӣ ва тавсияҳои методӣ нашр гардиданд.', 'Опубликованы аналитические статьи судей, обзоры кассационной практики и методические рекомендации.', 'Published analytical judicial articles, cassation reviews, and methodical recommendations for legal practice.', 'МАТБУОТИ СУДӢ', 'СУДЕБНАЯ ПЕЧАТЬ', 'JUDICIAL PRESS', '/themis-light-background.jpg', '/news', '10.08.2026', 4, 1);

  audit(req.user!.id, 'reset', 'slider_3d_all', 0);
  res.json({ ok: true, config: DEFAULT_SLIDER_3D_CONFIG });
});

// SSR and Static Frontend
const isProd = process.env.NODE_ENV === 'production';
import { pathToFileURL } from 'node:url';

// Scheduled publishing runs identically on both runtimes: the local server
// ticks every minute, the Worker gets a Cron Trigger and calls this directly.
export function runScheduler(): void {
  const now = new Date().toISOString();
  db.prepare("UPDATE content SET status='published', updated_at=CURRENT_TIMESTAMP WHERE status='scheduled' AND published_at <= ?").run(now);
}

// On Workers only /api/* and /uploads/* are served: Cloudflare Pages serves the
// SPA shell and the static assets, so neither the Vite dev middleware nor SSR
// belongs in the Worker bundle.
if (!isWorkerRuntime()) (async () => {
  if (!isProd) {
    const vite = await import('vite').then(m => m.createServer({
      server: { middlewareMode: true },
      appType: 'custom'
    }));
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/') || req.originalUrl.startsWith('/uploads/')) {
        res.status(404).json({error: 'Not found'});
        return;
      }
      try {
        const url = req.originalUrl;
        let template = fs.readFileSync(path.resolve('index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const { render } = await vite.ssrLoadModule('/src/entry-server.tsx');
        
        const { html: appHtml } = render(url);
        const html = template.replace('<!--ssr-outlet-->', appHtml);
        
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    /* ── Caching ──────────────────────────────────────────────────────
       Without this a returning visitor re-downloads the whole app on every
       visit. Three tiers, because one policy cannot be right for all of them:

         /assets/* and fingerprinted files  immutable for a year. Vite hashes
           the filenames, so the content behind a URL can never change.
         /api/*                             short max-age + ETag, so repeat
           reads cost a 304 instead of a payload.
         HTML                               no-store, never cached. The shell
           must be revalidated or a deploy would never reach anyone.        */    app.use(
      express.static(path.join(root, 'dist/client'), {
        index: false,
        setHeaders: (res, filePath) => {
          if (path.basename(filePath) === 'sw.js') {
            // A cached worker never updates, which strands users on old code.
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
            res.setHeader('Service-Worker-Allowed', '/');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(png|jpe?g|webp|avif|svg|ico|woff2?|glb|gltf|bin)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=2592000');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );

    app.use(async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/') || req.originalUrl.startsWith('/uploads/')) {
        res.status(404).json({error: 'Not found'});
        return;
      }
      try {
        const template = fs.readFileSync(path.resolve('dist/client/index.html'), 'utf-8');
        const url = req.originalUrl;
        const renderPath = pathToFileURL(path.resolve('dist/server/entry-server.js')).href;
        const { render } = await import(renderPath);
        
        const { html: appHtml } = render(url);
        const html = template.replace('<!--ssr-outlet-->', appHtml);

        res.status(200).set({
          'Content-Type': 'text/html; charset=utf-8',
          // never cache the shell, so a deploy reaches returning visitors
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  // Scheduler
  setInterval(runScheduler, 60000);

  app.listen(Number(process.env.CMS_PORT || 8787), () => console.log('Server is running at http://localhost:8787'));
})();

// The Worker entry imports the configured Express app from this module.
export { app };

