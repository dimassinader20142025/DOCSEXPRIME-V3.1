import { createPublicKey, createVerify } from 'crypto';

// Vérification serveur-side des jetons d'identité Google (RS256) sans dépendance.

const CERTS_URL = 'https://www.googleapis.com/oauth2/v1/certs';
let cached: { certs: Record<string, string>; expires: number } | null = null;

async function getGoogleCerts(): Promise<Record<string, string>> {
  if (cached && cached.expires > Date.now()) return cached.certs;
  const res = await fetch(CERTS_URL);
  if (!res.ok) throw new Error(`certs HTTP ${res.status}`);
  const certs = (await res.json()) as Record<string, string>;
  cached = { certs, expires: Date.now() + 60 * 60 * 1000 };
  return certs;
}

export async function verifyGoogleIdToken(
  rawToken: string,
  audience: string,
  serviceAccountEmail: string
): Promise<boolean> {
  const parts = rawToken.split('.');
  if (parts.length !== 3) return false;

  const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString()) as {
    alg?: string;
    kid?: string;
  };
  if (header.alg !== 'RS256' || !header.kid) return false;

  const certs = await getGoogleCerts();
  const cert = certs[header.kid];
  if (!cert) return false;

  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${parts[0]}.${parts[1]}`);
  if (!verifier.verify(createPublicKey(cert), Buffer.from(parts[2], 'base64url'))) return false;

  const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString()) as {
    iss?: string;
    aud?: string;
    email?: string;
    email_verified?: boolean | string;
    exp?: number;
  };
  const now = Math.floor(Date.now() / 1000);
  return (
    payload.iss === 'https://accounts.google.com' &&
    payload.aud === audience &&
    payload.email === serviceAccountEmail &&
    (payload.email_verified === true || payload.email_verified === 'true') &&
    typeof payload.exp === 'number' &&
    payload.exp > now
  );
}
