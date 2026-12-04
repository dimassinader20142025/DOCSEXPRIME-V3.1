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
  if (!process.env.SQL_HOST?.trim().startsWith('/cloudsql')) return false;

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 12000);
  try {
    const idToken = await fetchIdentityToken();
    const res = await fetch(BRIDGE_URL, {
      headers: { Authorization: `Bearer ${idToken}` },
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
