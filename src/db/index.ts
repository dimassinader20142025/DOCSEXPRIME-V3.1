import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

// POSTGRES_URL takes precedence so a host whose SQL_* are injected by a platform
// (Cloud Run socket) can still be pointed at an external managed PostgreSQL.
// The URL is mutable: Cloud Run fills it at boot from the internal bridge.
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

export const createPool = () => {
  if (!global._postgresPool) {
    const url = getPostgresUrl();
    global._postgresPool = new Pool(
      url
        ? {
            connectionString: postgresUrl,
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

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();

export const sqlDb = drizzle(pool, { schema });
