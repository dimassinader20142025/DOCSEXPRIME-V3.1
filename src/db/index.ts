import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
  var _postgresPoolKey: string | undefined;
}

// POSTGRES_URL takes precedence so a host whose SQL_* are injected by a platform
// (Cloud Run socket) can still be pointed at an external managed PostgreSQL.
// The URL is mutable: Cloud Run fills it at boot from the internal bridge, so
// the pool is created lazily and re-created if the resolved target changes.
let postgresUrl = process.env.POSTGRES_URL?.trim() || '';

export const getPostgresUrl = () => postgresUrl;

export function setPostgresUrl(url: string): void {
  postgresUrl = url.trim();
}

export const isPostgresConfigured = () =>
  Boolean(postgresUrl || (process.env.SQL_HOST?.trim() && process.env.SQL_DB_NAME?.trim()));

// Managed providers usually require TLS. Opt-in to avoid breaking hosts where
// the existing pool already connects without SSL.
const postgresSsl =
  process.env.SQL_SSL === 'true' ? { rejectUnauthorized: false } : undefined;

const poolKey = () => postgresUrl || `socket:${process.env.SQL_HOST || ''}`;

export const createPool = () => {
  const key = poolKey();
  if (global._postgresPool && global._postgresPoolKey === key) return global._postgresPool;

  if (global._postgresPool) {
    const stale = global._postgresPool;
    global._postgresPool = undefined;
    stale.end().catch(() => {});
  }

  const url = getPostgresUrl();
  global._postgresPool = new Pool(
    url
      ? {
          connectionString: url,
          ssl: { rejectUnauthorized: false },
          max: 10,
          connectionTimeoutMillis: 15000,
        }
      : {
          host: process.env.SQL_HOST,
          user: process.env.SQL_USER,
          password: process.env.SQL_PASSWORD,
          database: process.env.SQL_DB_NAME,
          ssl: postgresSsl,
          max: 10,
          connectionTimeoutMillis: 15000,
        }
  );
  global._postgresPoolKey = key;

  global._postgresPool.on('error', (err) => {
    console.error('Unexpected error on idle SQL pool client:', err);
  });

  return global._postgresPool;
};

let sqlDbCache: { key: string; db: ReturnType<typeof drizzle<typeof schema>> } | null = null;

export const getSqlDb = () => {
  const key = poolKey();
  if (!sqlDbCache || sqlDbCache.key !== key) {
    sqlDbCache = { key, db: drizzle(createPool(), { schema }) };
  }
  return sqlDbCache.db;
};
