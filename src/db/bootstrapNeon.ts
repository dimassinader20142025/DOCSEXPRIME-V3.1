import { getPostgresUrl, setPostgresUrl } from './index.ts';

const BRIDGE_URL = 'https://docsexprime-v3-1.onrender.com/api/internal/neon-dsn';

/**
 * Cloud Run's SQL_* point at the AI Studio Cloud SQL socket and its Secrets
 * panel is not writable for this account. The Render deployment owns the Neon
 * DSN, so it exposes it on a token-gated endpoint; we fetch it once at boot and
 * keep it in memory only (never logged or persisted).
 */
export async function tryBootstrapNeonDsn(): Promise<boolean> {
  if (getPostgresUrl()) return true;
  if (!process.env.SQL_HOST?.trim().startsWith('/cloudsql')) return false;

  const token = process.env.SESSION_SECRET?.trim();
  if (!token) return false;

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 10000);
  try {
    const res = await fetch(BRIDGE_URL, {
      headers: { 'x-bridge-token': token },
      signal: abort.signal,
    });
    if (!res.ok) {
      console.warn(`[DB] Pont Neon : HTTP ${res.status} — POSTGRES_URL inchangé`);
      return false;
    }
    const data = (await res.json()) as { url?: string };
    if (!data.url?.startsWith('postgresql://')) return false;
    setPostgresUrl(data.url);
    console.log('[DB] Pont Neon actif — DSN récupéré auprès du service Render (mémoire uniquement)');
    return true;
  } catch (err: any) {
    console.warn(`[DB] Pont Neon injoignable (${String(err?.message || err).slice(0, 120)})`);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
