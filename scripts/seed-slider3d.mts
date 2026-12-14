#!/usr/bin/env node
/**
 * Fill the 3D news carousel with real, published news.
 *
 * The slider table is content, not schema, so it is not in git. This script
 * turns the six freshest multi-language news items with photos into curated
 * slides, using the same mapping the public API uses (gallery cover, dd.mm.yyyy
 * date, keyword category, HTML-free summary).
 *
 * Portrait-only galleries get a 16:9 saliency crop written to
 * `data/uploads/slider/<slug>.jpg`; landscape photos are used as they are.
 *
 * Usage:
 *   node scripts/seed-slider3d.mts             # upsert the curated slides
 *   node scripts/seed-slider3d.mts --replace   # replace all custom slides
 *   node scripts/seed-slider3d.mts --force     # regenerate crops
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import sharp from 'sharp';
import { mapNewsToSlideData, parseGallery } from '../src/lib/slider3dNews.ts';

const ROOT = process.cwd();
const DB_PATH = path.join(ROOT, 'data', 'sudtj.sqlite');
const CROP_DIR = path.join(ROOT, 'data', 'uploads', 'slider');
const args = new Set(process.argv.slice(2));

type Category = { tj: string; ru: string; en: string };

interface CuratedSlide {
  slug: string;
  titleTj: string;
  titleRu: string;
  titleEn: string;
  category?: Category;
}

// The six most recent publications that carry a usable photo and all three
// language versions. Titles are stored in sentence case on purpose: the public
// component only re-cases ALL-CAPS CMS headlines, so curated slides stay exact.
const CURATED: CuratedSlide[] = [
  {
    slug: '5012',
    titleTj: 'Пешвои миллат — эҳёгари давлатдории миллии тоҷикон',
    titleRu: 'Президент государства — творец национальной государственности Таджикистана',
    titleEn: 'The President of the State — creator of the national statehood of Tajikistan',
    category: { tj: 'ДАВЛАТДОРӢ', ru: 'ГОСУДАРСТВЕННОСТЬ', en: 'STATEHOOD' },
  },
  {
    slug: '5010',
    titleTj: 'Ҳамкории байналмилалӣ дар самти таъмини адолати судӣ барои кӯдакон',
    titleRu: 'Международное сотрудничество в сфере обеспечения правосудия в отношении детей',
    titleEn: 'International cooperation in securing access to justice for children',
    category: { tj: 'АДОЛАТИ СУДӢ БАРОИ КӮДАКОН', ru: 'ПРАВОСУДИЕ ДЛЯ ДЕТЕЙ', en: 'JUSTICE FOR CHILDREN' },
  },
  {
    slug: '5007',
    titleTj: 'Форуми дувоздаҳуми миллӣ оид ба волоияти қонун',
    titleRu: 'XII Национальный форум по верховенству закона',
    titleEn: 'XII National Forum on the Rule of Law',
    category: { tj: 'ҲОКОМИЯТИ ҚОНУН', ru: 'ВЕРХОВЕНСТВО ЗАКОНА', en: 'RULE OF LAW' },
  },
  {
    slug: '4992',
    titleTj: 'Конфронси Созмони судяҳои Ҷумҳурии Тоҷикистон',
    titleRu: 'Конференция Объединения судей Республики Таджикистан',
    titleEn: 'Conference of the Union of Judges of the Republic of Tajikistan',
    category: { tj: 'СОЗМОНИ СУДЯҲО', ru: 'СОЮЗ СУДЕЙ', en: 'UNION OF JUDGES' },
  },
  {
    slug: '4987',
    titleTj: 'Форуми байналмилалии судяҳо оид ба моликияти зеҳнӣ дар Женева',
    titleRu: 'В Женеве состоялся международный форум судей по вопросам интеллектуальной собственности',
    titleEn: 'International Judicial Forum on Intellectual Property held in Geneva',
    category: { tj: 'МОЛИКИЯТИ ЗЕҲНӢ', ru: 'ИНТЕЛЛЕКТУАЛЬНАЯ СОБСТВЕННОСТЬ', en: 'INTELLECTUAL PROPERTY' },
  },
  {
    slug: '4983',
    titleTj: 'Меморандум дар бораи тафоҳум бо Созмони умумиҷаҳонии моликияти зеҳнӣ',
    titleRu: 'Подписан меморандум о взаимопонимании с Всемирной организацией интеллектуальной собственности',
    titleEn: 'Memorandum of understanding signed with the World Intellectual Property Organization',
    category: { tj: 'ҲАМКОРИИ БАЙНАЛМИЛАЛӢ', ru: 'МЕЖДУНАРОДНОЕ СОТРУДНИЧЕСТВО', en: 'INTERNATIONAL COOPERATION' },
  },
];

const localFile = (url: string) => path.join(ROOT, 'data', url.replace(/^\/+/, ''));

async function pickImage(row: any): Promise<string | undefined> {
  const gallery = parseGallery(row.gallery);
  let firstPortrait: string | undefined;
  let wideEnough: string | undefined;
  let firstLandscape: string | undefined;

  for (const url of gallery) {
    const file = localFile(url);
    if (!fs.existsSync(file)) continue;
    const meta = await sharp(file).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 1;
    const ratio = width / height;
    // Prefer a real 3:2 or wider frame (the card is 660x370); a 4:3 photo is
    // acceptable, a portrait one is cropped below.
    if (ratio >= 1.45 && !wideEnough) wideEnough = url;
    if (ratio >= 1.2 && !firstLandscape) firstLandscape = url;
    if (ratio < 1) firstPortrait ??= url;
  }

  if (wideEnough) return wideEnough;
  if (firstLandscape) return firstLandscape;
  if (!firstPortrait) return undefined;

  fs.mkdirSync(CROP_DIR, { recursive: true });
  const output = path.join(CROP_DIR, `${row.slug}.jpg`);
  if (!fs.existsSync(output) || args.has('--force')) {
    await sharp(localFile(firstPortrait))
      .resize(1280, 720, { fit: 'cover', position: sharp.strategy.attention })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(output);
    console.log(`  crop  ${firstPortrait} -> /uploads/slider/${row.slug}.jpg`);
  }
  return `/uploads/slider/${row.slug}.jpg`;
}

if (!fs.existsSync(DB_PATH)) {
  console.error(`[slider] database not found: ${DB_PATH}`);
  process.exit(1);
}

const db = new DatabaseSync(DB_PATH);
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

if (args.has('--replace')) {
  const removed = db.prepare('DELETE FROM slider_3d_slides').run();
  console.log(`[slider] removed ${removed.changes} previous slide(s)`);
}

const findNews = db.prepare(
  "SELECT * FROM content WHERE type='news' AND status='published' AND deleted_at IS NULL AND slug=?"
);
const findByLink = db.prepare('SELECT id FROM slider_3d_slides WHERE link_url=?');
const insert = db.prepare(`
  INSERT INTO slider_3d_slides (
    title_tj, title_ru, title_en, summary_tj, summary_ru, summary_en,
    category_tj, category_ru, category_en, image_url, link_url, date_text, sort_order, is_active
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
`);
const update = db.prepare(`
  UPDATE slider_3d_slides SET
    title_tj=?, title_ru=?, title_en=?,
    summary_tj=?, summary_ru=?, summary_en=?,
    category_tj=?, category_ru=?, category_en=?,
    image_url=?, link_url=?, date_text=?, sort_order=?, is_active=1,
    updated_at=datetime('now')
  WHERE id=?
`);

let order = 0;
for (const curated of CURATED) {
  const row = findNews.get(curated.slug) as any;
  if (!row) {
    console.warn(`[slider] skipped ${curated.slug}: published news not found`);
    continue;
  }

  const mapped = mapNewsToSlideData(row);
  const imageUrl = await pickImage(row);
  if (!imageUrl) {
    console.warn(`[slider] skipped ${curated.slug}: no gallery image on disk`);
    continue;
  }

  order += 1;
  const values = [
    curated.titleTj,
    curated.titleRu,
    curated.titleEn,
    mapped.summaryTj,
    mapped.summaryRu,
    mapped.summaryEn,
    curated.category?.tj || mapped.categoryTj,
    curated.category?.ru || mapped.categoryRu,
    curated.category?.en || mapped.categoryEn,
    imageUrl,
    `/news/${row.slug}`,
    mapped.dateText,
    order,
  ];

  const existing = findByLink.get(`/news/${row.slug}`) as any;
  if (existing) {
    update.run(...values, existing.id);
    console.log(`[slider] updated ${row.slug} (id ${existing.id}) -> ${imageUrl}`);
  } else {
    const result = insert.run(...values);
    console.log(`[slider] inserted ${row.slug} (id ${result.lastInsertRowid}) -> ${imageUrl}`);
  }
}

// Keep the carousel on hybrid so fresh news still appears if the curated set
// is emptied, but cap it at the curated count: the six current slides all use
// verified landscape photos, while a portrait-only news photo would be cropped
// hard by the 660x370 card.
const configRow = db.prepare("SELECT value FROM settings WHERE key='slider_3d_config'").get() as any;
const config = configRow
  ? { ...JSON.parse(configRow.value), sourceMode: 'hybrid', maxSlides: CURATED.length }
  : {
      sourceMode: 'hybrid',
      maxSlides: CURATED.length,
      cardTheme: 'glass',
      glowIntensity: 'medium',
      imageOverlayOpacity: 62,
    };
db.prepare(
  "INSERT INTO settings(\"key\",\"value\") VALUES('slider_3d_config',?) ON CONFLICT(\"key\") DO UPDATE SET \"value\"=excluded.\"value\""
).run(JSON.stringify(config));
console.log(`[slider] slider_3d_config: ${config.sourceMode}, max ${config.maxSlides}`);

const rows = db.prepare(
  'SELECT id, title_ru, image_url, link_url, date_text, sort_order, is_active FROM slider_3d_slides ORDER BY sort_order ASC, id ASC'
).all();
console.table(rows);
db.close();
console.log(`[slider] done — ${order} curated slide(s)`);
