import { Client } from 'pg';
import { getPostgresUrl } from './index.ts';

// One-shot copy of the legacy Cloud SQL data (users + personal journal) into the
// shared PostgreSQL. Cloud Run is the only client that can reach that instance
// (Unix socket, no IP), hence the migration runs inside the app container.
const SOURCE_HOST = process.env.SQL_HOST?.trim() || '';
const SOURCE_IS_SOCKET = SOURCE_HOST.startsWith('/cloudsql') || SOURCE_HOST.startsWith('/app/cloudsql');

export async function migrateLegacyCloudSql(): Promise<void> {
  if (!SOURCE_IS_SOCKET) return;
  const destUrl = getPostgresUrl();
  if (!destUrl) return;

  const src = new Client({
    host: SOURCE_HOST,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    connectionTimeoutMillis: 8000,
    query_timeout: 20000,
  });
  const dest = new Client({
    connectionString: destUrl,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
    query_timeout: 30000,
  });

  try {
    await src.connect();
    const t = await src.query(
      `SELECT to_regclass('public.users') AS u, to_regclass('public.clinical_journal_entries') AS j`
    );
    if (!t.rows[0].u) {
      console.log('[MIGRATE] aucune table users côté Cloud SQL — rien à copier');
      return;
    }

    const users = await src.query('SELECT * FROM users ORDER BY id');
    const entries = t.rows[0].j
      ? (await src.query('SELECT * FROM clinical_journal_entries ORDER BY id')).rows
      : [];

    await dest.connect();
    let copiedUsers = 0;
    for (const r of users.rows) {
      const res = await dest.query(
        `INSERT INTO users (id, uid, email, display_name, preferred_language, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (uid) DO NOTHING`,
        [r.id, r.uid, r.email, r.display_name, r.preferred_language, r.created_at, r.updated_at]
      );
      copiedUsers += res.rowCount ?? 0;
    }
    let copiedEntries = 0;
    for (const r of entries) {
      const res = await dest.query(
        `INSERT INTO clinical_journal_entries (id, user_id, title, content, category, language, mood_score, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
        [r.id, r.user_id, r.title, r.content, r.category, r.language, r.mood_score, r.created_at, r.updated_at]
      );
      copiedEntries += res.rowCount ?? 0;
    }

    await dest.query(
      `SELECT setval(pg_get_serial_sequence('users','id'), COALESCE((SELECT MAX(id) FROM users),1), (SELECT COUNT(*) FROM users) > 0)`
    );
    await dest.query(
      `SELECT setval(pg_get_serial_sequence('clinical_journal_entries','id'), COALESCE((SELECT MAX(id) FROM clinical_journal_entries),1), (SELECT COUNT(*) FROM clinical_journal_entries) > 0)`
    );

    console.log(
      `[MIGRATE] Cloud SQL → PostgreSQL : ${copiedUsers}/${users.rowCount} utilisateurs, ${copiedEntries}/${entries.length} entrées de journal`
    );
  } catch (err: any) {
    console.warn(`[MIGRATE] ignoré (${String(err?.message || err).slice(0, 160)})`);
  } finally {
    await src.end().catch(() => {});
    await dest.end().catch(() => {});
  }
}
