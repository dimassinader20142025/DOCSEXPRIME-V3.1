import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { createPool, isPostgresConfigured } from './db/index.ts';
import { tryBootstrapNeonDsn } from './db/bootstrapNeon.ts';

const DATA_DIR = process.env.DATA_DIR?.trim() || path.join(process.cwd(), 'data');
const SQLITE_PATH = path.join(DATA_DIR, 'docsexprime.db');

// PostgreSQL is used when POSTGRES_URL or SQL_*+SQL_DB_NAME resolve; otherwise
// the local SQLite file remains the store (dev machines, hosts without SQL_*).
// Reset at initDataStore() because POSTGRES_URL can arrive at boot (bridge).
let usePostgres = false;
let sqliteInstance: InstanceType<typeof Database> | null = null;

let pgReadyPromise: Promise<void> | null = null;

function getSqlite(): InstanceType<typeof Database> {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!sqliteInstance) {
    sqliteInstance = new Database(SQLITE_PATH);
    sqliteInstance.pragma('journal_mode = WAL');
    sqliteInstance.pragma('foreign_keys = ON');
    sqliteInstance.exec(`
      CREATE TABLE IF NOT EXISTS questions (
        id          TEXT PRIMARY KEY,
        question    TEXT NOT NULL,
        answer      TEXT,
        language    TEXT NOT NULL DEFAULT 'fr',
        author_age  INTEGER,
        author_gender TEXT,
        clinical_note TEXT,
        created_at  TEXT NOT NULL,
        answered_at TEXT
      );

      CREATE TABLE IF NOT EXISTS articles (
        id          TEXT PRIMARY KEY,
        rubric_id   TEXT NOT NULL,
        title_fr    TEXT NOT NULL,
        title_ar    TEXT NOT NULL,
        title_en    TEXT NOT NULL,
        summary_fr  TEXT,
        summary_ar  TEXT,
        summary_en  TEXT,
        content_fr  TEXT NOT NULL,
        content_ar  TEXT NOT NULL,
        content_en  TEXT NOT NULL,
        image_url   TEXT,
        is_video    INTEGER DEFAULT 0,
        video_url   TEXT,
        "references" TEXT,
        scientific  INTEGER DEFAULT 0,
        created_at  TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS clinician_config (
        id            TEXT PRIMARY KEY,
        passcode_hash TEXT NOT NULL,
        updated_at    TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_questions_created ON questions(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_articles_rubric   ON articles(rubric_id);
      CREATE INDEX IF NOT EXISTS idx_articles_created  ON articles(created_at DESC);
    `);
    console.log(`[DB] SQLite connecté → ${SQLITE_PATH}`);
  }
  return sqliteInstance;
}

const PG_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS questions (
    id            TEXT PRIMARY KEY,
    question      TEXT NOT NULL,
    answer        TEXT,
    language      TEXT NOT NULL DEFAULT 'fr',
    author_age    INTEGER,
    author_gender TEXT,
    clinical_note TEXT,
    created_at    TEXT NOT NULL,
    answered_at   TEXT
  );

  CREATE TABLE IF NOT EXISTS articles (
    id            TEXT PRIMARY KEY,
    rubric_id     TEXT NOT NULL,
    title_fr      TEXT NOT NULL,
    title_ar      TEXT NOT NULL,
    title_en      TEXT NOT NULL,
    summary_fr    TEXT,
    summary_ar    TEXT,
    summary_en    TEXT,
    content_fr    TEXT NOT NULL,
    content_ar    TEXT NOT NULL,
    content_en    TEXT NOT NULL,
    image_url     TEXT,
    is_video      INTEGER DEFAULT 0,
    video_url     TEXT,
    "references"  TEXT,
    scientific    INTEGER DEFAULT 0,
    created_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS clinician_config (
    id            TEXT PRIMARY KEY,
    passcode_hash TEXT NOT NULL,
    updated_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id                 SERIAL PRIMARY KEY,
    uid                TEXT NOT NULL UNIQUE,
    email              TEXT NOT NULL,
    display_name       TEXT,
    preferred_language TEXT NOT NULL DEFAULT 'fr',
    created_at         TIMESTAMP NOT NULL DEFAULT now(),
    updated_at         TIMESTAMP NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS clinical_journal_entries (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title      TEXT NOT NULL,
    content    TEXT NOT NULL,
    category   TEXT NOT NULL DEFAULT 'personal',
    language   TEXT NOT NULL DEFAULT 'fr',
    mood_score INTEGER,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
  );

  CREATE INDEX IF NOT EXISTS idx_questions_created ON questions(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_articles_rubric   ON articles(rubric_id);
  CREATE INDEX IF NOT EXISTS idx_articles_created  ON articles(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_journal_user      ON clinical_journal_entries(user_id);
`;

let legacyImportDone = false;

/**
 * One-time migration of the legacy SQLite file into PostgreSQL. Each table is
 * copied only when its PostgreSQL counterpart is still empty, and conflicts are
 * ignored so a Render/Cloud Run race cannot duplicate or overwrite rows.
 */
async function importLegacySqlite(): Promise<void> {
  if (legacyImportDone) return;
  legacyImportDone = true;

  if (!fs.existsSync(SQLITE_PATH)) return;

  let legacy: InstanceType<typeof Database> | null = null;
  try {
    legacy = new Database(SQLITE_PATH, { readonly: true, fileMustExist: true });
    const pool = createPool();

    const tableExists = (name: string) =>
      Boolean(
        legacy!
          .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`)
          .get(name)
      );

    const imported = { questions: 0, articles: 0, clinician: 0 };

    if (tableExists('questions')) {
      const count = Number((await pool.query('SELECT COUNT(*)::int AS c FROM questions')).rows[0].c);
      if (count === 0) {
        const rows = legacy.prepare('SELECT * FROM questions').all() as DBQuestion[];
        for (const row of rows) {
          const result = await pool.query(
            `INSERT INTO questions (id, question, answer, language, author_age, author_gender, clinical_note, created_at, answered_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
             ON CONFLICT (id) DO NOTHING`,
            [row.id, row.question, row.answer, row.language, row.author_age, row.author_gender, row.clinical_note, row.created_at, row.answered_at]
          );
          imported.questions += result.rowCount ?? 0;
        }
      }
    }

    if (tableExists('articles')) {
      const count = Number((await pool.query('SELECT COUNT(*)::int AS c FROM articles')).rows[0].c);
      if (count === 0) {
        const rows = legacy.prepare('SELECT * FROM articles').all() as DBArticle[];
        for (const row of rows) {
          const result = await pool.query(
            `INSERT INTO articles (id, rubric_id, title_fr, title_ar, title_en, summary_fr, summary_ar, summary_en,
               content_fr, content_ar, content_en, image_url, is_video, video_url, "references", scientific, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
             ON CONFLICT (id) DO NOTHING`,
            [row.id, row.rubric_id, row.title_fr, row.title_ar, row.title_en, row.summary_fr, row.summary_ar, row.summary_en,
              row.content_fr, row.content_ar, row.content_en, row.image_url, row.is_video, row.video_url, row.references, row.scientific, row.created_at]
          );
          imported.articles += result.rowCount ?? 0;
        }
      }
    }

    if (tableExists('clinician_config')) {
      const count = Number((await pool.query('SELECT COUNT(*)::int AS c FROM clinician_config')).rows[0].c);
      if (count === 0) {
        const row = legacy.prepare(`SELECT * FROM clinician_config WHERE id = 'primary'`).get() as
          | { id: string; passcode_hash: string; updated_at: string }
          | undefined;
        if (row) {
          const result = await pool.query(
            `INSERT INTO clinician_config (id, passcode_hash, updated_at)
             VALUES ($1,$2,$3)
             ON CONFLICT (id) DO NOTHING`,
            [row.id, row.passcode_hash, row.updated_at]
          );
          imported.clinician += result.rowCount ?? 0;
        }
      }
    }

    if (imported.questions || imported.articles || imported.clinician) {
      console.log(
        `[DB] Migration SQLite → PostgreSQL : ${imported.questions} questions, ${imported.articles} articles, ${imported.clinician} config praticien`
      );
    }
  } catch (err: any) {
    console.warn(`[DB] Import SQLite ignoré (${String(err?.message || err).slice(0, 160)})`);
  } finally {
    legacy?.close();
  }
}

function pgReady(): Promise<void> {
  if (!pgReadyPromise) {
    pgReadyPromise = (async () => {
      const pool = createPool();
      await pool.query(PG_SCHEMA_SQL);
      await importLegacySqlite();
    })().catch((err) => {
      pgReadyPromise = null;
      throw err;
    });
  }
  return pgReadyPromise;
}

/**
 * Initializes the active store before the HTTP server starts listening.
 * Falls back to SQLite when PostgreSQL is configured but unreachable, so a bad
 * SQL_* setting degrades to the previous behavior instead of taking the API down.
 */
export async function initDataStore(): Promise<void> {
  await tryBootstrapNeonDsn();
  usePostgres = isPostgresConfigured();

  if (!usePostgres) {
    getSqlite();
    return;
  }

  const attempts = 3;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await pgReady();
      console.log('[DB] PostgreSQL connecté — persistance partagée Render / Cloud Run');
      return;
    } catch (err: any) {
      console.warn(
        `[DB] PostgreSQL tentative ${attempt}/${attempts} échouée : ${String(err?.message || err).slice(0, 160)}`
      );
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  }

  usePostgres = false;
  getSqlite();
  console.error(
    '[DB] ⚠️ PostgreSQL injoignable — repli sur SQLite local. Vérifier SQL_HOST/SQL_USER/SQL_PASSWORD/SQL_DB_NAME (et SQL_SSL).'
  );
}

export function getDataStoreMode(): 'postgresql' | 'sqlite' {
  return usePostgres ? 'postgresql' : 'sqlite';
}

// ─── Helpers Questions ────────────────────────────────────────────────────────

export async function getAllQuestions(): Promise<DBQuestion[]> {
  if (!usePostgres) {
    return getSqlite().prepare(`SELECT * FROM questions ORDER BY created_at DESC`).all() as DBQuestion[];
  }
  await pgReady();
  const { rows } = await createPool().query(`SELECT * FROM questions ORDER BY created_at DESC`);
  return rows as DBQuestion[];
}

export async function insertQuestion(q: {
  id: string;
  question: string;
  language: string;
  authorAge?: number;
  authorGender?: string;
  createdAt: string;
  answer?: string | null;
  clinicalNote?: string | null;
  answeredAt?: string | null;
}): Promise<void> {
  const values = [
    q.id,
    q.question,
    q.answer ?? null,
    q.language,
    q.authorAge ?? null,
    q.authorGender ?? null,
    q.clinicalNote ?? null,
    q.createdAt,
    q.answeredAt ?? null,
  ];

  if (!usePostgres) {
    getSqlite()
      .prepare(`
        INSERT INTO questions (id, question, answer, language, author_age, author_gender, clinical_note, created_at, answered_at)
        VALUES (@id, @question, @answer, @language, @authorAge, @authorGender, @clinicalNote, @createdAt, @answeredAt)
      `)
      .run({
        id: q.id,
        question: q.question,
        answer: q.answer ?? null,
        language: q.language,
        authorAge: q.authorAge ?? null,
        authorGender: q.authorGender ?? null,
        clinicalNote: q.clinicalNote ?? null,
        createdAt: q.createdAt,
        answeredAt: q.answeredAt ?? null,
      });
    return;
  }

  await pgReady();
  await createPool().query(
    `INSERT INTO questions (id, question, answer, language, author_age, author_gender, clinical_note, created_at, answered_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    values
  );
}

export async function answerQuestion(
  id: string,
  answer: string,
  clinicalNote: string | null,
  answeredAt: string
): Promise<boolean> {
  if (!usePostgres) {
    const info = getSqlite()
      .prepare(`
        UPDATE questions
        SET answer = @answer, clinical_note = @clinicalNote, answered_at = @answeredAt
        WHERE id = @id
      `)
      .run({ id, answer, clinicalNote, answeredAt });
    return info.changes > 0;
  }

  await pgReady();
  const result = await createPool().query(
    `UPDATE questions SET answer = $2, clinical_note = $3, answered_at = $4 WHERE id = $1`,
    [id, answer, clinicalNote, answeredAt]
  );
  return (result.rowCount ?? 0) > 0;
}

// ─── Helpers Articles ─────────────────────────────────────────────────────────

const ARTICLE_COLUMNS = [
  'id', 'rubric_id', 'title_fr', 'title_ar', 'title_en',
  'summary_fr', 'summary_ar', 'summary_en',
  'content_fr', 'content_ar', 'content_en',
  'image_url', 'is_video', 'video_url', '"references"', 'scientific', 'created_at',
];

function articleValues(a: DBArticle): Array<string | number | null> {
  return [
    a.id, a.rubric_id, a.title_fr, a.title_ar, a.title_en,
    a.summary_fr, a.summary_ar, a.summary_en,
    a.content_fr, a.content_ar, a.content_en,
    a.image_url, a.is_video, a.video_url, a.references, a.scientific, a.created_at,
  ];
}

export async function getAllArticles(): Promise<DBArticle[]> {
  if (!usePostgres) {
    return getSqlite().prepare(`SELECT * FROM articles ORDER BY created_at DESC`).all() as DBArticle[];
  }
  await pgReady();
  const { rows } = await createPool().query(`SELECT * FROM articles ORDER BY created_at DESC`);
  return rows as DBArticle[];
}

export async function insertArticle(a: DBArticle): Promise<void> {
  if (!usePostgres) {
    getSqlite()
      .prepare(`
        INSERT INTO articles (${ARTICLE_COLUMNS.join(', ')})
        VALUES (${ARTICLE_COLUMNS.map((_, i) => '@p' + i).join(', ')})
      `)
      .run(Object.fromEntries(articleValues(a).map((value, i) => ['p' + i, value])));
    return;
  }

  await pgReady();
  const placeholders = ARTICLE_COLUMNS.map((_, i) => `$${i + 1}`).join(',');
  await createPool().query(
    `INSERT INTO articles (${ARTICLE_COLUMNS.join(', ')}) VALUES (${placeholders})`,
    articleValues(a)
  );
}

/**
 * Seed/upsert used at boot for the static catalogue. Keeps the existing row's
 * created_at and any clinician edits made to article content are overwritten by
 * the shipped catalogue, matching the previous SQLite seeding behavior.
 */
export async function upsertArticleSeed(a: DBArticle): Promise<void> {
  if (!usePostgres) {
    getSqlite()
      .prepare(`
        INSERT INTO articles (${ARTICLE_COLUMNS.join(', ')})
        VALUES (${ARTICLE_COLUMNS.map((_, i) => '@p' + i).join(', ')})
        ON CONFLICT(id) DO UPDATE SET
          rubric_id = excluded.rubric_id,
          title_fr = excluded.title_fr,
          title_ar = excluded.title_ar,
          title_en = excluded.title_en,
          summary_fr = excluded.summary_fr,
          summary_ar = excluded.summary_ar,
          summary_en = excluded.summary_en,
          content_fr = excluded.content_fr,
          content_ar = excluded.content_ar,
          content_en = excluded.content_en,
          image_url = excluded.image_url,
          is_video = excluded.is_video,
          video_url = excluded.video_url,
          "references" = excluded."references",
          scientific = excluded.scientific
      `)
      .run(Object.fromEntries(articleValues(a).map((value, i) => ['p' + i, value])));
    return;
  }

  await pgReady();
  const placeholders = ARTICLE_COLUMNS.map((_, i) => `$${i + 1}`).join(',');
  await createPool().query(
    `INSERT INTO articles (${ARTICLE_COLUMNS.join(', ')}) VALUES (${placeholders})
     ON CONFLICT (id) DO UPDATE SET
       rubric_id = EXCLUDED.rubric_id,
       title_fr = EXCLUDED.title_fr,
       title_ar = EXCLUDED.title_ar,
       title_en = EXCLUDED.title_en,
       summary_fr = EXCLUDED.summary_fr,
       summary_ar = EXCLUDED.summary_ar,
       summary_en = EXCLUDED.summary_en,
       content_fr = EXCLUDED.content_fr,
       content_ar = EXCLUDED.content_ar,
       content_en = EXCLUDED.content_en,
       image_url = EXCLUDED.image_url,
       is_video = EXCLUDED.is_video,
       video_url = EXCLUDED.video_url,
       "references" = EXCLUDED."references",
       scientific = EXCLUDED.scientific`,
    articleValues(a)
  );
}

export async function deleteArticle(id: string): Promise<boolean> {
  if (!usePostgres) {
    const info = getSqlite().prepare(`DELETE FROM articles WHERE id = @id`).run({ id });
    return info.changes > 0;
  }

  await pgReady();
  const result = await createPool().query(`DELETE FROM articles WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
}

// ─── Helpers Configuration Praticien ──────────────────────────────────────────

export async function getClinicianPasscodeHash(): Promise<string | null> {
  if (!usePostgres) {
    const row = getSqlite()
      .prepare(`SELECT passcode_hash FROM clinician_config WHERE id = 'primary'`)
      .get() as { passcode_hash?: string } | undefined;
    return row?.passcode_hash ?? null;
  }

  await pgReady();
  const { rows } = await createPool().query(
    `SELECT passcode_hash FROM clinician_config WHERE id = 'primary'`
  );
  return (rows[0]?.passcode_hash as string | undefined) ?? null;
}

export async function claimClinicianPasscodeHash(passcodeHash: string, updatedAt: string): Promise<boolean> {
  if (!usePostgres) {
    const info = getSqlite()
      .prepare(`
        INSERT OR IGNORE INTO clinician_config (id, passcode_hash, updated_at)
        VALUES ('primary', @passcodeHash, @updatedAt)
      `)
      .run({ passcodeHash, updatedAt });
    return info.changes > 0;
  }

  await pgReady();
  const result = await createPool().query(
    `INSERT INTO clinician_config (id, passcode_hash, updated_at)
     VALUES ('primary', $1, $2)
     ON CONFLICT (id) DO NOTHING`,
    [passcodeHash, updatedAt]
  );
  return (result.rowCount ?? 0) > 0;
}

// ─── Types internes DB ────────────────────────────────────────────────────────

export interface DBQuestion {
  id: string;
  question: string;
  answer: string | null;
  language: string;
  author_age: number | null;
  author_gender: string | null;
  clinical_note: string | null;
  created_at: string;
  answered_at: string | null;
}

export interface DBArticle {
  id: string;
  rubric_id: string;
  title_fr: string;
  title_ar: string;
  title_en: string;
  summary_fr: string | null;
  summary_ar: string | null;
  summary_en: string | null;
  content_fr: string;
  content_ar: string;
  content_en: string;
  image_url: string | null;
  is_video: number;
  video_url: string | null;
  references: string | null;
  scientific: number;
  created_at: string;
}
