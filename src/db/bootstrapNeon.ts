import { getPostgresUrl, setPostgresUrl } from './index.ts';

// Cloud Run's SQL_* point at the AI Studio Cloud SQL socket and its Secrets
// panel is not writable for this account. The Render deployment owns the Neon
// DSN, so it exposes it on an endpoint gated by Google identity-token checks;
// we fetch it once at boot and keep it in memory only (never logged/persisted).

const BRIDGE_URL = 'https://docsexprime-v3-1.onrender.com/api/internal/neon-dsn';
const BRIDGE_AUDIENCE = 'docsexprime-neon-bridge';

async function fetchIdentityToken(): Promise<string> {
  const url =
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity' +
    `?audience=${encodeURIComponent(BRIDGE_AUDIENCE)}&format=full`;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 8000);
  try {
    const res = await fetch(url, { headers: { 'Metadata-Flavor': 'Google' }, signal: abort.signal });
    if (!res.ok) throw new Error(`metadata HTTP ${res.status}`);
    return (await res.text()).trim();
  } finally {
    clearTimeout(timer);
  }
}

export async function tryBootstrapNeonDsn(): Promise<boolean> {
  if (getPostgresUrl()) return true;
  const host = process.env.SQL_HOST?.trim() || '';
  const onCloudSqlSocket = host.startsWith('/cloudsql') || host.startsWith('/app/cloudsql');
  if (!onCloudSqlSocket) return false;

  // Render's free tier sleeps when idle and needs ~50s to wake up.
  // Instead of blocking container startup and triggering Cloud Run health check failure,
  // we attempt a quick fetch with a shorter timeout. If Render is asleep, we log once
  // and gracefully let initDataStore fall back immediately to SQLite so the container boots successfully.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 6000);
  try {
    const idToken = await fetchIdentityToken();
    const res = await fetch(BRIDGE_URL, {
      headers: { Authorization: `Bearer ${idToken}` },
      signal: abort.signal,
    });
    if (!res.ok) {
      console.warn(`[DB] Pont Neon : HTTP ${res.status} (Render probablement en veille, basculement immédiat)`);
    } else {
      const data = (await res.json()) as { url?: string };
      if (data.url?.startsWith('postgresql://')) {
        setPostgresUrl(data.url);
        console.log('[DB] Pont Neon actif — DSN récupéré auprès du service Render (mémoire uniquement)');
        return true;
      }
    }
  } catch (err: any) {
    console.warn(
      `[DB] Pont Neon non disponible (${String(err?.message || err).slice(0, 100)}) — démarrage sur SQLite local.`
    );
  } finally {
    clearTimeout(timer);
  }
  return false;
}
