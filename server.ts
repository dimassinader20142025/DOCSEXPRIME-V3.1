import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import { randomUUID, randomBytes, scryptSync, timingSafeEqual, createHmac, createHash } from 'crypto';
import {
  getAllQuestions,
  insertQuestion,
  answerQuestion,
  getAllArticles,
  insertArticle,
  deleteArticle,
  getClinicianPasscodeHash,
  claimClinicianPasscodeHash,
  upsertArticleSeed,
  initDataStore,
  getDataStoreMode,
  DBArticle,
} from './src/db.js';
import { articles as staticArticles } from './src/data/articles.js';
import { migrateLegacyCloudSql } from './src/db/cloudSqlMigrate.js';
import { verifyGoogleIdToken } from './src/db/googleIdTokenVerify.js';
import { detectCrisisProtocol, buildCrisisFallbackReply } from './src/utils/crisisProtocol.js';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import {
  createUserJournalEntry,
  deleteUserJournalEntry,
  getOrCreateUser,
  getUserJournalEntries,
} from './src/db/users.ts';

dotenv.config();


// Initialize the Google GenAI SDK securely on the server
// Note: User-Agent headers are set as instructed for AI Studio build telemetry
function getGenAI(timeoutMs = 35000) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: timeoutMs,
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Per-key, per-model cooldown cache when a model hits daily free-tier quota exhaustion
// Prevents wasting latency & rate limits hammering an exhausted model on every message
const geminiModelQuotaCooldown = new Map<string, number>();

function getGeminiCooldownKey(model: string): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const keyHash = createHash('sha256').update(apiKey).digest('hex').slice(0, 12);
  return `${keyHash}:${model}`;
}

function isGeminiModelCoolingDown(model: string): boolean {
  const until = geminiModelQuotaCooldown.get(getGeminiCooldownKey(model)) ?? 0;
  if (until <= Date.now()) {
    geminiModelQuotaCooldown.delete(getGeminiCooldownKey(model));
    return false;
  }
  return true;
}

function markGeminiModelCooldown(model: string, durationMs = 10 * 60 * 1000) {
  geminiModelQuotaCooldown.set(getGeminiCooldownKey(model), Date.now() + durationMs);
}

const app = express();
app.use(express.json());

// CORS allowlist for external static frontends (e.g. InfinityFree custom domain)
const DEFAULT_ALLOWED_ORIGINS = [
  'https://docsexprime-v3-1.pages.dev',
  'https://docsexprime-tunisie.site',
  'https://www.docsexprime-tunisie.site',
  'http://docsexprime-tunisie.site',
  'http://www.docsexprime-tunisie.site',
  'https://docsexprime-tunisie.site.je',
  'https://www.docsexprime-tunisie.site.je',
  'http://docsexprime-tunisie.site.je',
  'http://www.docsexprime-tunisie.site.je',
];
const envAllowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOriginsSet = new Set([
  ...DEFAULT_ALLOWED_ORIGINS,
  ...envAllowedOrigins,
]);

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOriginsSet.has(origin.toLowerCase().replace(/\/+$/, ''))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Ops-Key');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// AI Studio dev server runs on DEFAULT_APP_PORT=3000 behind NGINX (8080); Cloud Run injects PORT=8080
function getPort(): number {
  const portArgIndex = process.argv.indexOf('--port');
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const parsed = parseInt(process.argv[portArgIndex + 1], 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  if (process.env.DEFAULT_APP_PORT) {
    const parsed = parseInt(process.env.DEFAULT_APP_PORT, 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  if (process.env.PORT) {
    const parsed = parseInt(process.env.PORT, 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  return 3000;
}

const PORT = getPort();

// ─── Sécurité & Sessions Praticien ────────────────────────────────────────────
const rawEnvSessionSecret = process.env.SESSION_SECRET?.trim();
const envPasscodeForSecret = process.env.CLINICIAN_PASSCODE?.trim();
const derivedPasscodeSecret = envPasscodeForSecret
  ? createHmac('sha256', envPasscodeForSecret)
      .update('docsexprime-clinician-session-v1')
      .digest('hex')
  : null;

// Primary secret used for signing new tokens issued by this instance
const SESSION_SECRET = rawEnvSessionSecret || derivedPasscodeSecret || randomBytes(32).toString('hex');
const SESSION_SECRET_SOURCE: 'env' | 'derived_from_passcode' | 'ephemeral' = rawEnvSessionSecret
  ? 'env'
  : envPasscodeForSecret
  ? 'derived_from_passcode'
  : 'ephemeral';

// All valid candidate secrets accepted for verifying tokens across instances
const ACCEPTED_SESSION_SECRETS: string[] = Array.from(
  new Set(
    [
      ...(rawEnvSessionSecret ? rawEnvSessionSecret.split(',').map((s) => s.trim()) : []),
      derivedPasscodeSecret,
      SESSION_SECRET,
    ].filter(Boolean) as string[]
  )
);

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 heures
const revokedTokens = new Map<string, number>();

interface ClinicianTokenPayload {
  role: 'certified_clinician';
  jti: string;
  iat: number;
  exp: number;
}

function pruneRevokedTokens() {
  const now = Date.now();
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= now) {
      revokedTokens.delete(jti);
    }
  }
}

function hashPasscode(passcode: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPasscode(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const derived = scryptSync(passcode, salt, 64);
  const expected = Buffer.from(hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const inputDigest = createHash('sha256').update(input, 'utf8').digest();
  const envDigest = createHash('sha256').update(envPasscode, 'utf8').digest();
  return timingSafeEqual(inputDigest, envDigest);
}

function signClinicianToken(): string {
  const now = Date.now();
  const payload: ClinicianTokenPayload = {
    role: 'certified_clinician',
    jti: randomUUID(),
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

function verifyClinicianToken(token: string): ClinicianTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }

  let signatureValid = false;
  for (const secret of ACCEPTED_SESSION_SECRETS) {
    const candidateSig = createHmac('sha256', secret).update(payloadB64).digest();
    if (candidateSig.length === providedSig.length && timingSafeEqual(candidateSig, providedSig)) {
      signatureValid = true;
      break;
    }
  }

  if (!signatureValid) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as ClinicianTokenPayload;
    if (
      payload?.role !== 'certified_clinician' ||
      typeof payload.jti !== 'string' ||
      typeof payload.exp !== 'number' ||
      Date.now() >= payload.exp
    ) {
      return null;
    }
    pruneRevokedTokens();
    if (revokedTokens.has(payload.jti)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

function requireClinicianAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Authentification praticien requise.',
      code: 'UNAUTHORIZED',
    });
  }
  const payload = verifyClinicianToken(token);
  if (!payload) {
    return res.status(401).json({
      success: false,
      error: 'Session praticien invalide ou expirée. Veuillez vous reconnecter.',
      code: 'UNAUTHORIZED',
    });
  }
  (req as any).clinician = payload;
  next();
}

function requireAdminOps(req: express.Request, res: express.Response, next: express.NextFunction) {
  const expected = (process.env.ADMIN_OPS_KEY || '').trim();
  if (!expected) {
    return res.status(503).json({
      success: false,
      error: 'Console Ops non configurée sur ce serveur (ADMIN_OPS_KEY absent).',
      code: 'ADMIN_OPS_NOT_CONFIGURED',
    });
  }
  const provided = String(req.headers['x-admin-ops-key'] || '').trim();
  const providedBuf = Buffer.from(provided);
  const expectedBuf = Buffer.from(expected);
  const valid =
    providedBuf.length === expectedBuf.length && timingSafeEqual(providedBuf, expectedBuf);
  if (!valid) {
    return res.status(403).json({
      success: false,
      error: 'Clé admin Ops invalide.',
      code: 'ADMIN_OPS_DENIED',
    });
  }
  next();
}

// ─── Helpers : conversion DB → format API ─────────────────────────────────────

/** Convertit une ligne DB (snake_case) vers le format QAPair utilisé par le frontend */
function dbRowToQAPair(row: any) {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer ?? undefined,
    language: row.language,
    authorAge: row.author_age ?? undefined,
    authorGender: row.author_gender ?? undefined,
    clinicalNote: row.clinical_note ?? undefined,
    createdAt: row.created_at,
    answeredAt: row.answered_at ?? undefined,
  };
}

/** Convertit une ligne DB (snake_case) vers le format Article utilisé par le frontend */
function dbRowToArticle(row: any) {
  return {
    id: row.id,
    rubricId: row.rubric_id,
    title:   { fr: row.title_fr,   ar: row.title_ar,   en: row.title_en   },
    summary: { fr: row.summary_fr ?? '', ar: row.summary_ar ?? '', en: row.summary_en ?? '' },
    content: { fr: row.content_fr, ar: row.content_ar, en: row.content_en },
    imageUrl:   row.image_url   ?? undefined,
    isVideo:    row.is_video === 1,
    videoUrl:   row.video_url  ?? undefined,
    references: row.references  ?? undefined,
    scientific: row.scientific  === 1,
  };
}

// ─── Seeding initial (s'exécute une seule fois si la DB est vide) ─────────────

async function seedDatabase() {
  // Seeder les questions de démonstration
  const existingQuestions = await getAllQuestions();
  if (existingQuestions.length === 0) {
    const seedQuestions = [
      {
        id: randomUUID(),
        question: "Est-ce qu'on est obligé de faire sa première fois juste après le mariage ? J'ai un peu peur.",
        answer: "Absolument pas. Il n'y a aucune obligation de consommer le mariage dès le premier soir. C'est une fausse croyance très répandue qui génère de l'anxiété de performance. Prenez le temps de communiquer avec votre partenaire, d'installer un climat de confiance réciproque et d'agir uniquement lorsque vous vous sentez tous les deux pleinement prêts physiquement et émotionnellement.",
        language: 'fr', authorAge: 22, authorGender: 'femme',
        clinicalNote: "Anxiété sexuelle liée à la pression de la 'nuit de noces' (vaginisme psychologique potentiel).",
        createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
        answeredAt: new Date(Date.now() - 3600000 * 24 * 2.5).toISOString(),
      },
      {
        id: randomUUID(),
        question: "كيفاش نحمي روحي وصاحبتي من الأمراض المنقولة جنسياً والواقي الذكري وين يتباع ؟",
        answer: "الواقي الذكري (Préservatif) هو الوسيلة الوحيدة والفعالة لحمايتك أنت وشريكتك من الأمراض المنقولة جنسياً. الواقي متوفر في كل الصيدليات التونسية والمغازات الكبرى، وكذلك مجاناً في مراكز الديوان الوطني للأسرة (ONFP).",
        language: 'ar', authorAge: 19, authorGender: 'homme',
        clinicalNote: "Besoin d'éducation préventive sur l'accessibilité de la double protection.",
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        answeredAt: new Date(Date.now() - 3600000 * 4.5).toISOString(),
      },
      {
        id: randomUUID(),
        question: "Is sexual harassment punished by law in Tunisia? Someone is blackmailing me with a photo.",
        answer: "Yes, sexual harassment and blackmail are heavily punished by Tunisian Law. Under Organic Law 58 of 2017, sending or distributing private pictures without consent is a severe crime. Call the free national hotline 1899 available 24/7.",
        language: 'en', authorAge: 20, authorGender: 'femme',
        clinicalNote: "Cyberharcèlement avec chantage. Accompagnement juridique via la Loi 58-2017.",
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        answeredAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
      },
    ];

    for (const q of seedQuestions) {
      await insertQuestion(q);
    }
    console.log('[DB] ✅ Questions de démonstration seedées');
  }

  // Seeder et synchroniser tous les articles médicaux et scientifiques v4.0
  const now = new Date().toISOString();
  for (const a of staticArticles) {
    await upsertArticleSeed({
      id: a.id,
      rubric_id: a.rubricId,
      title_fr: a.title.fr,
      title_ar: a.title.ar,
      title_en: a.title.en,
      summary_fr: a.summary?.fr ?? '',
      summary_ar: a.summary?.ar ?? '',
      summary_en: a.summary?.en ?? '',
      content_fr: a.content.fr,
      content_ar: a.content.ar,
      content_en: a.content.en,
      image_url: a.imageUrl ?? null,
      is_video: a.isVideo ? 1 : 0,
      video_url: a.videoUrl ?? null,
      references: a.references ?? null,
      scientific: a.scientific ? 1 : 0,
      created_at: now,
    });
  }
  console.log(`[DB] ✅ ${staticArticles.length} articles synchronisés (DocSexprime v4.0)`);
}

// (initialisation et seeding effectués au démarrage, voir startServer)

// ─── Health Route ─────────────────────────────────────────────────────────────
app.get(['/api/health', '/health'], (_req, res) => {
  res.json({
    status: 'ok',
    server: 'DocSexprime Tunisia v4.0',
    dataStore: getDataStoreMode(),
    timestamp: new Date().toISOString(),
  });
});

// ─── Pont Neon (interne) ─────────────────────────────────────────────────────
// Le service Render détient le DSN Neon ; Cloud Run le récupère au démarrage.
// Seul un jeton d'identité Google signé pour le compte de service Cloud Run est
// accepté — aucun secret partagé n'est stocké nulle part.

const NEON_BRIDGE_AUDIENCE = 'docsexprime-neon-bridge';
const NEON_BRIDGE_SA = '250394056850-compute@developer.gserviceaccount.com';

function buildDsnFromSqlEnv(): string {
  const host = process.env.SQL_HOST?.trim();
  const user = process.env.SQL_USER?.trim();
  const pass = process.env.SQL_PASSWORD;
  const db = process.env.SQL_DB_NAME?.trim();
  if (!host || host.startsWith('/cloudsql') || !user || !pass || !db) return '';
  const ssl = process.env.SQL_SSL === 'true' ? '?sslmode=require' : '';
  return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host.split(':')[0]}/${db}${ssl}`;
}

app.get('/api/internal/neon-dsn', async (req, res) => {
  const header = String(req.headers.authorization || '');
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const authorized =
    token.length > 0 &&
    (await verifyGoogleIdToken(token, NEON_BRIDGE_AUDIENCE, NEON_BRIDGE_SA).catch(() => false));
  if (!authorized) return res.status(404).json({ error: 'Not found' });

  const url = process.env.POSTGRES_URL?.trim() || buildDsnFromSqlEnv();
  if (!url) return res.status(404).json({ error: 'Not found' });
  res.setHeader('Cache-Control', 'no-store');
  res.json({ url });
});

// ─── Routes API Articles ──────────────────────────────────────────────────────

// GET tous les articles
app.get('/api/articles', async (_req, res) => {
  try {
    const rows = await getAllArticles();
    if (!rows || rows.length === 0) {
      // Fallback vers les articles statiques si la DB est en cours d'initialisation
      return res.json(staticArticles);
    }
    res.json(rows.map(dbRowToArticle));
  } catch (err: any) {
    console.error('Error in /api/articles, serving static fallback:', err);
    res.json(staticArticles);
  }
});

// POST créer un article (Dashboard Admin - Protégé)
app.post('/api/articles', requireClinicianAuth, async (req, res) => {
  try {
    const { rubricId, title, summary, content, imageUrl, isVideo, videoUrl, references, scientific } = req.body || {};

    if (
      typeof title?.fr !== 'string' || !title.fr.trim() ||
      typeof title?.ar !== 'string' || !title.ar.trim() ||
      typeof title?.en !== 'string' || !title.en.trim()
    ) {
      return res.status(400).json({ error: 'Multi-language title is required (fr, ar, en)' });
    }
    if (
      typeof content?.fr !== 'string' || !content.fr.trim() ||
      typeof content?.ar !== 'string' || !content.ar.trim() ||
      typeof content?.en !== 'string' || !content.en.trim()
    ) {
      return res.status(400).json({ error: 'Multi-language content is required (fr, ar, en)' });
    }

    const newArticle: DBArticle = {
      id: randomUUID(),
      rubric_id:  typeof rubricId === 'string' && rubricId.trim() ? rubricId.trim() : 'body',
      title_fr:   title.fr.trim(),
      title_ar:   title.ar.trim(),
      title_en:   title.en.trim(),
      summary_fr: typeof summary?.fr === 'string' ? summary.fr.trim() : '',
      summary_ar: typeof summary?.ar === 'string' ? summary.ar.trim() : '',
      summary_en: typeof summary?.en === 'string' ? summary.en.trim() : '',
      content_fr: content.fr.trim(),
      content_ar: content.ar.trim(),
      content_en: content.en.trim(),
      image_url:  typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
      is_video:   isVideo ? 1 : 0,
      video_url:  typeof videoUrl === 'string' && videoUrl.trim() ? videoUrl.trim() : null,
      references: typeof references === 'string' && references.trim() ? references.trim() : null,
      scientific: scientific ? 1 : 0,
      created_at: new Date().toISOString(),
    };

    await insertArticle(newArticle);
    res.status(201).json(dbRowToArticle(newArticle));
  } catch (err: any) {
    console.error('Error inserting article:', err);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

// DELETE supprimer un article (Protégé)
app.delete('/api/articles/:id', requireClinicianAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await deleteArticle(id);
    if (!deleted) return res.status(404).json({ error: 'Article not found' });
    res.json({ success: true, message: 'Article deleted successfully' });
  } catch (err: any) {
    console.error('Error deleting article:', err);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

// ─── Routes API Questions ─────────────────────────────────────────────────────

// GET toutes les questions
app.get('/api/questions', async (_req, res) => {
  try {
    const rows = await getAllQuestions();
    res.json(rows.map(dbRowToQAPair));
  } catch (err: any) {
    console.error('Error in /api/questions:', err);
    res.status(500).json({ error: 'Failed to fetch questions', message: err.message });
  }
});

// POST soumettre une nouvelle question anonyme
app.post('/api/questions', async (req, res) => {
  const { question, language, authorAge, authorGender } = req.body;
  if (!question?.trim()) {
    return res.status(400).json({ error: 'Question text is required' });
  }

  const newQ = {
    id:          randomUUID(),
    question:    question.trim(),
    language:    language || 'fr',
    authorAge:   authorAge ? parseInt(authorAge) : undefined,
    authorGender: authorGender || undefined,
    createdAt:   new Date().toISOString(),
  };

  try {
    await insertQuestion(newQ);
  } catch (err: any) {
    console.error('Error inserting question:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
  res.status(201).json(dbRowToQAPair({ ...newQ, author_age: newQ.authorAge, author_gender: newQ.authorGender, created_at: newQ.createdAt, answer: null, clinical_note: null, answered_at: null }));
});

// POST publier une réponse de clinicien (Protégé)
app.post('/api/questions/:id/answer', requireClinicianAuth, async (req, res) => {
  const { id } = req.params;
  const { answer, clinicalNote } = req.body || {};

  if (typeof answer !== 'string' || !answer.trim()) {
    return res.status(400).json({ error: 'Answer text is required' });
  }

  try {
    const answeredAt = new Date().toISOString();
    const note = typeof clinicalNote === 'string' && clinicalNote.trim() ? clinicalNote.trim() : null;
    const updated = await answerQuestion(id, answer.trim(), note, answeredAt);

    if (!updated) return res.status(404).json({ error: 'Question not found' });

    // Retourner la question mise à jour
    const rows = await getAllQuestions();
    const q = rows.find(r => r.id === id);
    return res.json(dbRowToQAPair(q));
  } catch (err: any) {
    console.error('Error answering question:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

// ─── Routes Authentification & Sécurité Praticien ────────────────────────────
app.get('/api/auth/clinician/status', async (_req, res) => {
  try {
    const envPasscode = (process.env.CLINICIAN_PASSCODE || '').trim();
    const dbHash = await getClinicianPasscodeHash();
    res.json({
      configured: Boolean(envPasscode || dbHash),
    });
  } catch (err: any) {
    console.error('Error checking clinician status:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/auth/clinician/setup', async (req, res) => {
  try {
    const envPasscode = (process.env.CLINICIAN_PASSCODE || '').trim();
    const existingHash = await getClinicianPasscodeHash();

    if (envPasscode || existingHash) {
      return res.status(409).json({
        success: false,
        error: 'Un code praticien est déjà configuré.',
      });
    }

    const { passcode } = req.body || {};
    if (typeof passcode !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Veuillez saisir un code d\'accès valide.',
      });
    }

    const trimmed = passcode.trim();
    if (trimmed.length < 8 || trimmed.length > 128) {
      return res.status(400).json({
        success: false,
        error: 'Le code d\'accès doit contenir au moins 8 caractères.',
      });
    }

    const passcodeHash = hashPasscode(trimmed);
    const claimed = await claimClinicianPasscodeHash(passcodeHash, new Date().toISOString());
    if (!claimed) {
      return res.status(409).json({
        success: false,
        error: 'Un code praticien est déjà configuré.',
      });
    }

    const token = signClinicianToken();
    return res.status(201).json({
      success: true,
      token,
      role: 'certified_clinician',
    });
  } catch (err: any) {
    console.error('Error setting clinician passcode:', err);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

app.post('/api/auth/clinician', async (req, res) => {
  try {
    const { passcode } = req.body || {};
    if (!passcode || typeof passcode !== 'string' || !passcode.trim()) {
      return res.status(400).json({ success: false, error: 'Veuillez saisir un code d\'accès.' });
    }

    const candidate = passcode.trim();
    const envPasscode = (process.env.CLINICIAN_PASSCODE || '').trim();

    let isValid = false;
    if (envPasscode) {
      isValid = verifyEnvPasscode(candidate, envPasscode);
    } else {
      const dbHash = await getClinicianPasscodeHash();
      if (!dbHash) {
        return res.status(409).json({
          success: false,
          needsSetup: true,
          error: 'Aucun code praticien n\'est encore configuré. Veuillez définir le code initial.',
        });
      }
      isValid = verifyScryptPasscode(candidate, dbHash);
    }

    if (isValid) {
      return res.json({
        success: true,
        token: signClinicianToken(),
        role: 'certified_clinician',
      });
    }

    return res.status(401).json({ success: false, error: 'Code d\'accès clinicien invalide.' });
  } catch (err: any) {
    console.error('Error authenticating clinician:', err);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

app.post('/api/auth/clinician/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) {
    const payload = verifyClinicianToken(token);
    if (payload) {
      pruneRevokedTokens();
      revokedTokens.set(payload.jti, payload.exp);
    }
  }
  res.json({ success: true });
});

app.get('/api/auth/clinician/verify', requireClinicianAuth, (_req, res) => {
  res.json({
    valid: true,
    sessionSecretSource: SESSION_SECRET_SOURCE,
  });
});

// ─── Route Export Données Cliniques (JSON - Protégée) ─────────────────────────
app.get('/api/export/qa', requireClinicianAuth, async (_req, res) => {
  try {
    const questions = (await getAllQuestions()).map(dbRowToQAPair);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="docsexprime_qa_export.json"');
    res.json({
      platform: "DocSexprime Tunisia v4.0",
      exportedAt: new Date().toISOString(),
      totalQuestions: questions.length,
      questions,
    });
  } catch (err: any) {
    console.error('Error exporting Q&A:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ─── Routes Agent Admin & Diagnostic Stack (Protégées Praticien) ──────────────
const DIAGNOSTIC_ALLOWED_TARGETS: Array<{
  id: string;
  name: string;
  url: string;
  role: 'frontend' | 'primary_backend' | 'backup_backend';
}> = [
  {
    id: 'cloudflare',
    name: 'Cloudflare Pages (Frontend)',
    url: 'https://docsexprime-v3-1.pages.dev',
    role: 'frontend',
  },
  {
    id: 'render',
    name: 'Render (Backend Principal)',
    url: 'https://docsexprime-v3-1.onrender.com',
    role: 'primary_backend',
  },
  {
    id: 'cloudrun',
    name: 'Cloud Run (Backend Secours)',
    url: 'https://docsexprime-v3-1-250394056850.europe-west2.run.app',
    role: 'backup_backend',
  },
];

const CORS_PROBE_ORIGIN = 'https://docsexprime-v3-1.pages.dev';

interface ProbeTargetResult {
  id: string;
  name: string;
  url: string;
  role: 'frontend' | 'primary_backend' | 'backup_backend';
  ok: boolean;
  httpStatus: number | null;
  latencyMs: number;
  corsAllowed: boolean | null;
  clinicianConfigured: boolean | null;
  articlesCount: number | null;
  tokenAccepted: boolean | null;
  remoteSecretSource: string | null;
  error?: string;
}

async function probeAllowedTarget(
  target: (typeof DIAGNOSTIC_ALLOWED_TARGETS)[number],
  bearerToken: string | null
): Promise<ProbeTargetResult> {
  const start = Date.now();
  try {
    if (target.role === 'frontend') {
      const res = await fetch(`${target.url}/`, {
        signal: AbortSignal.timeout(8000),
      });
      return {
        ...target,
        ok: res.ok,
        httpStatus: res.status,
        latencyMs: Date.now() - start,
        corsAllowed: null,
        clinicianConfigured: null,
        articlesCount: null,
        tokenAccepted: null,
        remoteSecretSource: null,
      };
    }

    const [statusRes, articlesRes, verifyRes] = await Promise.all([
      fetch(`${target.url}/api/auth/clinician/status`, {
        headers: { Origin: CORS_PROBE_ORIGIN },
        signal: AbortSignal.timeout(8000),
      }),
      fetch(`${target.url}/api/articles`, {
        headers: { Origin: CORS_PROBE_ORIGIN },
        signal: AbortSignal.timeout(8000),
      }),
      bearerToken
        ? fetch(`${target.url}/api/auth/clinician/verify`, {
            headers: {
              Origin: CORS_PROBE_ORIGIN,
              Authorization: `Bearer ${bearerToken}`,
            },
            signal: AbortSignal.timeout(8000),
          }).catch(() => null)
        : Promise.resolve(null),
    ]);

    const acao = statusRes.headers.get('access-control-allow-origin');
    const corsAllowed = acao === CORS_PROBE_ORIGIN;
    const statusJson = await statusRes.json().catch(() => null);
    const articlesJson = await articlesRes.json().catch(() => null);
    const verifyJson = verifyRes ? await verifyRes.json().catch(() => null) : null;

    const tokenAccepted =
      !verifyRes
        ? null
        : verifyRes.status === 200
        ? true
        : verifyRes.status === 401
        ? false
        : null;

    return {
      ...target,
      ok: statusRes.ok && articlesRes.ok,
      httpStatus: statusRes.status,
      latencyMs: Date.now() - start,
      corsAllowed,
      clinicianConfigured: typeof statusJson?.configured === 'boolean' ? statusJson.configured : null,
      articlesCount: Array.isArray(articlesJson) ? articlesJson.length : null,
      tokenAccepted,
      remoteSecretSource:
        typeof verifyJson?.sessionSecretSource === 'string' ? verifyJson.sessionSecretSource : null,
    };
  } catch (err: any) {
    return {
      ...target,
      ok: false,
      httpStatus: null,
      latencyMs: Date.now() - start,
      corsAllowed: target.role === 'frontend' ? null : false,
      clinicianConfigured: null,
      articlesCount: null,
      tokenAccepted: null,
      remoteSecretSource: null,
      error: String(err?.message || 'Unreachable').slice(0, 140),
    };
  }
}

app.post('/api/admin/diagnostics/run', requireClinicianAuth, requireAdminOps, async (req, res) => {
  try {
    const includeAiProbe = Boolean(req.body?.includeAiProbe);
    const callerToken = extractBearerToken(req);

    const allArticles = await getAllArticles();
    const allQuestions = await getAllQuestions();
    const unansweredQuestionsCount = allQuestions.filter((q) => !q.answer).length;

    const runtime = {
      nodeVersion: process.version,
      nodeEnv: process.env.NODE_ENV || 'development',
      uptimeSeconds: Math.round(process.uptime()),
      articlesCount: allArticles.length,
      questionsCount: allQuestions.length,
      unansweredQuestionsCount,
      ttsCacheEntries: ttsAudioCache.size,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      clinicianPasscodeEnvConfigured: Boolean(process.env.CLINICIAN_PASSCODE?.trim()),
      sessionSecretConfigured: SESSION_SECRET_SOURCE !== 'ephemeral',
      sessionSecretSource: SESSION_SECRET_SOURCE,
      mapsKeyConfigured: Boolean(
        process.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || process.env.GOOGLE_MAPS_API_KEY?.trim()
      ),
      allowedOrigins: Array.from(allowedOriginsSet),
      dataStore: getDataStoreMode(),
    };

    const targets = await Promise.all(
      DIAGNOSTIC_ALLOWED_TARGETS.map((t) => probeAllowedTarget(t, callerToken))
    );

    let aiProbe: {
      tested: boolean;
      status: string;
      httpStatus: number | null;
      latencyMs: number | null;
      detail: string;
    } = {
      tested: false,
      status: runtime.geminiConfigured ? 'configured' : 'missing_key',
      httpStatus: null,
      latencyMs: null,
      detail: runtime.geminiConfigured
        ? 'Clé GEMINI_API_KEY présente (cliquez sur « Tester aussi Gemini IA » pour lancer un test actif).'
        : 'Clé GEMINI_API_KEY absente.',
    };

    if (includeAiProbe) {
      const ai = getGenAI(10000);
      if (!ai) {
        aiProbe = {
          tested: true,
          status: 'missing_key',
          httpStatus: null,
          latencyMs: 0,
          detail: 'GEMINI_API_KEY absente dans les variables serveur.',
        };
      } else {
        const t0 = Date.now();
        const probeModels: Array<{ model: string; thinkingLevel?: ThinkingLevel }> = [
          { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
          { model: 'gemini-3.1-flash-lite' },
        ];
        let probeErr: any = null;
        let activeModel = 'gemini-4-hydrogen';
        for (const candidate of probeModels) {
          if (isGeminiModelCoolingDown(candidate.model)) {
            continue;
          }
          try {
            activeModel = candidate.model;
            const probeRes = await ai.models.generateContent({
              model: candidate.model,
              contents: 'OK',
              config: candidate.thinkingLevel
                ? { thinkingConfig: { thinkingLevel: candidate.thinkingLevel } }
                : undefined,
            });
            aiProbe = {
              tested: true,
              status: probeRes.text?.trim() ? 'ok' : 'empty',
              httpStatus: 200,
              latencyMs: Date.now() - t0,
              detail: probeRes.text?.trim()
                ? `Gemini (${candidate.model}) répond normalement.`
                : 'Réponse vide reçue.',
            };
            probeErr = null;
            break;
          } catch (err: any) {
            probeErr = err;
            const mapped = isNonRetryableGeminiError(err);
            if (mapped?.code === 'DAILY_QUOTA_EXCEEDED') {
              markGeminiModelCooldown(candidate.model);
            }
            if (mapped?.code === 'INVALID_API_KEY') break;
          }
        }

        if (probeErr) {
          const mapped = isNonRetryableGeminiError(probeErr);
          const errStatus = Number(probeErr?.status || probeErr?.statusCode || mapped?.status || 503);
          aiProbe = {
            tested: true,
            status:
              mapped?.code === 'INVALID_API_KEY'
                ? 'invalid_key'
                : mapped?.code === 'DAILY_QUOTA_EXCEEDED' || mapped?.code === 'RATE_LIMIT'
                ? 'rate_limit'
                : 'overloaded',
            httpStatus: errStatus,
            latencyMs: Date.now() - t0,
            detail: `[${activeModel}] ${String(probeErr?.message || 'Erreur Gemini').slice(0, 140)}`,
          };
        }
      }
    }

    const issues: Array<{
      severity: 'critical' | 'warning' | 'ok';
      code: string;
      title: string;
      detail: string;
      action: string;
    }> = [];

    if (!runtime.geminiConfigured) {
      issues.push({
        severity: 'critical',
        code: 'MISSING_GEMINI_KEY',
        title: 'Clé GEMINI_API_KEY absente',
        detail: "L'assistant Amel IA et la synthèse vocale Gemini serveur ne peuvent pas démarrer.",
        action: 'Ajoutez GEMINI_API_KEY dans les variables serveur (AI Studio / Render / Cloud Run).',
      });
    }

    if (SESSION_SECRET_SOURCE === 'ephemeral') {
      issues.push({
        severity: 'warning',
        code: 'EPHEMERAL_SESSION_SECRET',
        title: 'SESSION_SECRET non partagé entre instances',
        detail:
          'Un secret temporaire en mémoire est utilisé : en cas de basculement Render ↔ Cloud Run, les praticiens devront se reconnecter.',
        action: 'Définissez la même valeur aléatoire SESSION_SECRET (ou CLINICIAN_PASSCODE) sur Render et sur Cloud Run.',
      });
    }

    for (const target of targets) {
      if (!target.ok) {
        issues.push({
          severity: target.role === 'backup_backend' ? 'warning' : 'critical',
          code: `TARGET_DOWN_${target.id.toUpperCase()}`,
          title: `${target.name} indisponible`,
          detail: target.error || `Statut HTTP ${target.httpStatus ?? 'inconnu'}`,
          action:
            target.role === 'primary_backend'
              ? 'Vérifiez les logs Render et laissez le basculement Cloud Run actif.'
              : 'Vérifiez la révision active et le déploiement sur ce service.',
        });
      } else if (target.role !== 'frontend' && !target.corsAllowed) {
        issues.push({
          severity: 'warning',
          code: `CORS_MISSING_${target.id.toUpperCase()}`,
          title: `CORS Cloudflare Pages manquant sur ${target.name}`,
          detail: `L'origine ${CORS_PROBE_ORIGIN} n'est pas renvoyée dans Access-Control-Allow-Origin.`,
          action: `Ajoutez ${CORS_PROBE_ORIGIN} dans ALLOWED_ORIGINS sur ${target.name} et redéployez.`,
        });
      }

      if (target.role !== 'frontend' && target.ok && target.tokenAccepted === false) {
        issues.push({
          severity: 'warning',
          code: `SESSION_SECRET_MISMATCH_${target.id.toUpperCase()}`,
          title: `SESSION_SECRET désaligné sur ${target.name}`,
          detail: `${target.name} a rejeté (401) le jeton signé par l'instance active (source locale : ${SESSION_SECRET_SOURCE}).`,
          action:
            'Supprimez SESSION_SECRET sur Cloud Run pour dériver le même secret depuis CLINICIAN_PASSCODE, ou définissez exactement la même valeur SESSION_SECRET sur Render et Cloud Run.',
        });
      }
    }

    if (aiProbe.tested && aiProbe.status !== 'ok') {
      issues.push({
        severity: aiProbe.status === 'invalid_key' ? 'critical' : 'warning',
        code: `GEMINI_${aiProbe.status.toUpperCase()}`,
        title:
          aiProbe.status === 'rate_limit'
            ? 'Quota gratuit Gemini atteint (429)'
            : aiProbe.status === 'invalid_key'
            ? 'Clé GEMINI_API_KEY refusée'
            : 'Surcharge temporaire Gemini (503)',
        detail: aiProbe.detail,
        action:
          aiProbe.status === 'invalid_key'
            ? 'Remplacez GEMINI_API_KEY dans Settings > Secrets, Render et Cloud Run.'
            : 'Le basculement vers le serveur de secours, le cache TTS et la voix navigateur restent actifs ; activez la facturation sur la clé API pour lever le plafond gratuit.',
      });
    }

    if (issues.length === 0) {
      issues.push({
        severity: 'ok',
        code: 'ALL_SYSTEMS_HEALTHY',
        title: 'Toute la stack multi-serveurs est saine',
        detail: 'Cloudflare Pages, Render, Cloud Run, CORS et la configuration locale répondent correctement.',
        action: 'Aucune intervention requise.',
      });
    }

    res.json({
      timestamp: new Date().toISOString(),
      runtime,
      aiProbe,
      targets,
      issues,
    });
  } catch (err: any) {
    console.error('Error in /api/admin/diagnostics/run:', err);
    res.status(500).json({ error: err?.message || 'Diagnostics failed' });
  }
});

app.post('/api/admin/diagnostics/analyze', requireClinicianAuth, requireAdminOps, async (req, res) => {
  const { question, snapshot, language = 'fr' } = req.body || {};
  const cleanQuestion =
    typeof question === 'string' && question.trim()
      ? question.trim().slice(0, 1500)
      : 'Analyse ce rapport de stack technique et donne les actions prioritaires.';

  const ai = getGenAI(18000);
  if (!ai) {
    return res.status(500).json({
      error: getLocalizedAdvisorError(language, 'missing_key'),
      code: 'MISSING_API_KEY',
    });
  }

  const safeSnapshot = snapshot
    ? JSON.stringify({
        timestamp: snapshot.timestamp,
        runtime: snapshot.runtime,
        aiProbe: snapshot.aiProbe,
        targets: snapshot.targets,
        issues: snapshot.issues,
      }).slice(0, 6000)
    : 'No snapshot provided.';

  const langHint =
    language === 'ar'
      ? 'Respond clearly in Arabic.'
      : language === 'en'
      ? 'Respond clearly in English.'
      : 'Respond clearly in French.';

  const opsInstruction = `You are the "DocSexprime Stack Ops Advisor", a senior DevOps & full-stack troubleshooting assistant for the DocSexprime Tunisie v4.0 platform.
Architecture context:
- Static frontend hosted on Cloudflare Pages (https://docsexprime-v3-1.pages.dev) and InfinityFree (https://docsexprime-tunisie.site.je), built with Vite + VITE_API_BASE_URL (Render) + VITE_API_FALLBACK_URL (Cloud Run).
- Primary backend on Render (https://docsexprime-v3-1.onrender.com) and backup backend on Google Cloud Run (https://docsexprime-v3-1-250394056850.europe-west2.run.app), Node.js + Express + better-sqlite3 + @google/genai.
- CI/CD multi-server workflow in .github/workflows/deploy-multi-stack.yml and .github/workflows/deploy-infinityfree.yml.
- Never ask the user to paste secret values into chat or client code; always refer to GitHub Repository Secrets, Render Environment, or Cloud Run Variables.
- ${langHint} Keep recommendations concrete, concise, ordered by priority, and strictly grounded in the diagnostic snapshot provided.`;

  const promptContent = `Diagnostic snapshot:\n${safeSnapshot}\n\nAdmin request:\n${cleanQuestion}`;

  const result = await generateTextWithModelFallback(ai, promptContent, opsInstruction);
  if (result.text) {
    return res.json({ analysis: result.text });
  }

  return sendGeminiAdvisorError(res, language, result.lastError);
});

// ─── Routes API Journal Personnel (Cloud SQL + Firebase Auth) ────────────────
app.get('/api/sql/journal', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    const displayName = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    await getOrCreateUser(uid, email, displayName);
    const entries = await getUserJournalEntries(uid);
    res.json({ entries });
  } catch (error: any) {
    console.error('Failed to fetch journal entries:', error);
    res.status(500).json({ error: error?.message || 'Unable to load journal entries.' });
  }
});

app.post('/api/sql/journal', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    const displayName = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    const { title, content, category, language, moodScore } = req.body || {};

    if (typeof title !== 'string' || !title.trim() || title.trim().length > 200) {
      return res.status(400).json({ error: 'Valid title is required (1-200 characters).' });
    }
    if (typeof content !== 'string' || !content.trim() || content.trim().length > 10000) {
      return res.status(400).json({ error: 'Valid content is required (1-10000 characters).' });
    }

    const validCategory =
      category === 'consultation' || category === 'wellbeing' ? category : 'personal';
    const validLang = language === 'ar' || language === 'en' ? language : 'fr';
    const parsedMood =
      moodScore === undefined || moodScore === null
        ? null
        : Number.isInteger(Number(moodScore)) && Number(moodScore) >= 1 && Number(moodScore) <= 5
        ? Number(moodScore)
        : null;

    const entry = await createUserJournalEntry(uid, email, {
      title: title.trim(),
      content: content.trim(),
      category: validCategory,
      language: validLang,
      moodScore: parsedMood,
      displayName,
    });

    res.status(201).json({ entry });
  } catch (error: any) {
    console.error('Failed to create journal entry:', error);
    res.status(500).json({ error: error?.message || 'Unable to save journal entry.' });
  }
});

app.delete('/api/sql/journal/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const entryId = parseInt(req.params.id, 10);
    if (!Number.isInteger(entryId) || entryId <= 0) {
      return res.status(400).json({ error: 'Invalid entry ID.' });
    }

    const deleted = await deleteUserJournalEntry(uid, entryId);
    if (!deleted) {
      return res.status(404).json({ error: 'Journal entry not found.' });
    }

    res.json({ success: true });
  } catch (error: any) {
    console.error('Failed to delete journal entry:', error);
    res.status(500).json({ error: error?.message || 'Unable to delete journal entry.' });
  }
});

function getLocalizedAdvisorError(
  language: string,
  kind: 'missing_key' | 'invalid_key' | 'daily_quota' | 'rate_limit' | 'overloaded' | 'upstream'
): string {
  const lang = language === 'ar' ? 'ar' : language === 'en' ? 'en' : 'fr';
  const messages = {
    missing_key: {
      fr: "Le service d'IA Amel n'est pas encore configuré : la clé GEMINI_API_KEY est absente. Veuillez l'ajouter ou la sélectionner dans le panneau Settings > Secrets, puis réessayer.",
      ar: "خدمة المساعدة الذكية أمل غير مفعّلة حالياً لأن مفتاح GEMINI_API_KEY غير مضبوط. يرجى إضافته أو التحقق منه في لوحة Settings > Secrets ثم إعادة المحاولة.",
      en: "The Amel AI service is not configured yet: GEMINI_API_KEY is missing. Please set or select your API key in the Settings > Secrets panel and try again."
    },
    invalid_key: {
      fr: "La clé GEMINI_API_KEY configurée a été refusée par le service Gemini (clé invalide ou permissions insuffisantes). Veuillez vérifier ou mettre à jour votre clé dans Settings > Secrets.",
      ar: "تم رفض مفتاح GEMINI_API_KEY من طرف خدمة Gemini (مفتاح غير صالح أو بدون صلاحيات). يرجى التحقق من المفتاح أو تحديثه في Settings > Secrets.",
      en: "The configured GEMINI_API_KEY was rejected by Gemini (invalid key or insufficient permissions). Please verify or update your key in Settings > Secrets."
    },
    daily_quota: {
      fr: "Le quota journalier gratuit du modèle Gemini est atteint pour aujourd'hui. Veuillez réessayer plus tard ou associer une clé API avec facturation activée dans Settings > Secrets.",
      ar: "تم بلوغ الحد اليومي المجاني لخدمة Gemini لهذا اليوم. يرجى المحاولة لاحقاً أو ربط مفتاح API مفعّل بالفوترة في Settings > Secrets.",
      en: "The free-tier daily quota for Gemini has been reached. Please try again later or select a billing-enabled API key in Settings > Secrets."
    },
    rate_limit: {
      fr: "Amel reçoit actuellement trop de demandes simultanées. Veuillez patienter quelques secondes avant de renvoyer votre question.",
      ar: "تتلقى أمل حالياً عدداً كبيراً من الطلبات في نفس الوقت. يرجى الانتظار بضع ثوانٍ ثم إعادة إرسال سؤالك.",
      en: "Amel is temporarily experiencing high demand. Please wait a few seconds and send your question again."
    },
    overloaded: {
      fr: "Les serveurs Gemini connaissent momentanément une forte affluence. Veuillez renvoyer votre question dans quelques secondes.",
      ar: "تشهد خوادم Gemini ضغطاً مؤقتاً حالياً. يرجى إعادة إرسال سؤالك بعد بضع ثوانٍ.",
      en: "Gemini servers are temporarily experiencing high demand. Please send your question again in a few seconds."
    },
    upstream: {
      fr: "Amel n'a pas pu obtenir de réponse du modèle IA pour le moment. Veuillez réessayer dans un instant.",
      ar: "تعذر على أمل الحصول على إجابة من نموذج الذكاء الاصطناعي حالياً. يرجى المحاولة مرة أخرى بعد قليل.",
      en: "Amel could not retrieve a response from the AI model right now. Please try again shortly."
    }
  };
  return messages[kind][lang];
}

function isNonRetryableGeminiError(
  err: any
): { status: number; code: 'INVALID_API_KEY' | 'DAILY_QUOTA_EXCEEDED' | 'RATE_LIMIT' | 'BAD_REQUEST' } | null {
  const status = Number(err?.status || err?.statusCode || err?.code || 0);
  const msg = String(err?.message || '').toUpperCase();

  if (
    status === 401 ||
    status === 403 ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('API KEY NOT VALID') ||
    msg.includes('PERMISSION_DENIED')
  ) {
    return { status: 403, code: 'INVALID_API_KEY' };
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('QUOTA')) {
    const isDailyQuota =
      msg.includes('GENERATEREQUESTSPERDAY') ||
      msg.includes('PERDAY') ||
      msg.includes('PER DAY') ||
      msg.includes('LIMIT: 20') ||
      msg.includes('QUOTAVALUE":"20');
    return {
      status: 429,
      code: isDailyQuota ? 'DAILY_QUOTA_EXCEEDED' : 'RATE_LIMIT',
    };
  }
  if (status === 400 || status === 404 || msg.includes('NOT_FOUND') || msg.includes('INVALID_ARGUMENT')) {
    return { status: status || 400, code: 'BAD_REQUEST' };
  }
  return null;
}

async function generateTextWithModelFallback(
  ai: GoogleGenAI,
  contents: any,
  systemInstruction: string
): Promise<{ text: string | null; modelUsed: string | null; lastError: any }> {
  const attemptPlan: Array<{ model: string; thinkingLevel?: ThinkingLevel; backoffMs: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, backoffMs: 350 },
    { model: 'gemini-3.1-flash-lite', backoffMs: 650 },
    { model: 'gemini-3.1-flash-lite', backoffMs: 0 },
  ];

  let lastError: any = null;
  let lastDailyQuotaError: any = null;
  let ranAnyAttempt = false;

  for (let i = 0; i < attemptPlan.length; i++) {
    const { model, thinkingLevel, backoffMs } = attemptPlan[i];
    if (isGeminiModelCoolingDown(model)) {
      continue;
    }

    ranAnyAttempt = true;
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: thinkingLevel
          ? {
              systemInstruction,
              thinkingConfig: { thinkingLevel },
            }
          : {
              systemInstruction,
            },
      });
      const text = response.text?.trim();
      if (!text) {
        throw new Error(`Empty response from ${model}`);
      }
      return { text, modelUsed: model, lastError: null };
    } catch (err: any) {
      lastError = err;
      const mapped = isNonRetryableGeminiError(err);

      if (mapped?.code === 'INVALID_API_KEY') {
        break;
      }

      if (mapped?.code === 'DAILY_QUOTA_EXCEEDED') {
        lastDailyQuotaError = err;
        markGeminiModelCooldown(model);
        // Skip remaining retries on the exact same quota-exhausted model
        while (i + 1 < attemptPlan.length && attemptPlan[i + 1].model === model) {
          i++;
        }
        continue;
      }

      if (mapped?.code === 'RATE_LIMIT') {
        // Jump straight to alternate model if available; brief pause only before a retry of same model
        if (i + 1 < attemptPlan.length && attemptPlan[i + 1].model !== model) {
          continue;
        }
      }

      if (backoffMs > 0 && i < attemptPlan.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      }
    }
  }

  // If every model is currently in daily quota cooldown, probe flash-lite once to verify reset status
  if (!ranAnyAttempt) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents,
        config: { systemInstruction },
      });
      const text = response.text?.trim();
      if (text) {
        geminiModelQuotaCooldown.delete(getGeminiCooldownKey('gemini-3.1-flash-lite'));
        return { text, modelUsed: 'gemini-3.1-flash-lite', lastError: null };
      }
    } catch (err: any) {
      lastError = err;
    }
  }

  return {
    text: null,
    modelUsed: null,
    lastError: lastError || lastDailyQuotaError,
  };
}

function sendGeminiAdvisorError(res: express.Response, language: string, err: any) {
  const mapped = isNonRetryableGeminiError(err);
  const errStatus = Number(err?.status || err?.statusCode || 0);
  const errMsg = String(err?.message || '');
  console.warn('Amel Gemini API notice:', errStatus, errMsg.slice(0, 200));

  if (mapped?.code === 'INVALID_API_KEY') {
    return res.status(401).json({
      error: getLocalizedAdvisorError(language, 'invalid_key'),
      code: 'INVALID_API_KEY',
    });
  }
  if (mapped?.code === 'DAILY_QUOTA_EXCEEDED') {
    return res.status(429).json({
      error: getLocalizedAdvisorError(language, 'daily_quota'),
      code: 'DAILY_QUOTA_EXCEEDED',
    });
  }
  if (mapped?.code === 'RATE_LIMIT') {
    return res.status(429).json({
      error: getLocalizedAdvisorError(language, 'rate_limit'),
      code: 'RATE_LIMIT',
    });
  }
  if (
    errStatus === 503 ||
    errStatus === 504 ||
    errMsg.toUpperCase().includes('UNAVAILABLE') ||
    errMsg.toUpperCase().includes('DEADLINE_EXCEEDED') ||
    errMsg.toUpperCase().includes('TIMEOUT') ||
    errMsg.toUpperCase().includes('ABORT')
  ) {
    return res.status(503).json({
      error: getLocalizedAdvisorError(language, 'overloaded'),
      code: 'UPSTREAM_ERROR',
    });
  }
  return res.status(500).json({
    error: getLocalizedAdvisorError(language, 'upstream'),
    code: 'UPSTREAM_ERROR',
  });
}

// API Route: Call Gemini as Virtual Sexologist Advisor "Amel"
app.post('/api/amel-advisor', async (req, res) => {
  const { prompt, language = 'fr', history } = req.body || {};

  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Prompt is required', code: 'EMPTY_PROMPT' });
  }

  const cleanPrompt = prompt.trim().slice(0, 3000);
  const crisis = detectCrisisProtocol(cleanPrompt);
  const lang: 'fr' | 'ar' | 'en' = language === 'ar' ? 'ar' : language === 'en' ? 'en' : 'fr';

  const ai = getGenAI(18000);
  if (!ai) {
    if (crisis.triggered && crisis.category) {
      return res.json({
        reply: buildCrisisFallbackReply(crisis.category, lang),
        crisisProtocol: crisis,
      });
    }
    return res.status(500).json({
      error: getLocalizedAdvisorError(language, 'missing_key'),
      code: 'MISSING_API_KEY'
    });
  }

  try {
    const responseLanguageHint =
      language === 'ar'
        ? 'The interface language is Arabic/Tunisian Derja; respond in clear, warm Arabic / Tunisian Derja unless the user clearly writes in another language.'
        : language === 'en'
        ? 'The interface language is English; respond in clear, precise English unless the user clearly writes in another language.'
        : 'The interface language is French; respond in clear, empathetic, precise French unless the user clearly writes in another language.';

    const crisisDirective = crisis.triggered
      ? `\n\n[CRITICAL CLINICAL CRISIS PROTOCOL — CATEGORY: ${crisis.category}]:
The user's message indicates urgent distress, violence, non-consensual intimate image blackmail/sextortion, or self-harm risk.
You MUST immediately:
1. Validate their safety without judgment or blame ("you are not at fault").
2. Prioritize Tunisia's free 24/7 national helpline **1899** (and **190** SAMU / **197** Police Secours / **193** Garde Nationale when physical danger or medical trauma exists).
3. If digital blackmail or sexual assault: remind them under Tunisian Organic Law n° 58-2017 to preserve screenshots/evidence without deleting, block/do not pay the blackmailer, and within 72h seek a medical exam/PEP at emergencies or ONFP clinics if physically assaulted.
4. Keep your response calm, concise, trauma-informed, and step-by-step.`
      : '';

    const systemInstruction = `You are "Amel" (أمل), the senior clinical sexology virtual advisor for "DocSexprime Tunisie" (v4.0), an evidence-based sexual and reproductive health education platform for young Tunisians (ages 15-25) and healthcare professionals.

Core clinical standards:
- Ground your answers in peer-reviewed reproductive medicine, anatomy, gynecology/urology, and clinical sexology.
- Answer the user's actual question directly, clearly, and thoroughly on the first reply. Do NOT deflect with vague "tell me more about your situation" prompts when the user has already asked a clear medical or educational question.
- Keep a warm, non-judgmental, scientifically objective, and supportive tone. Never moralize or shame.
- Keep responses concise, clear, and well-structured (around 120–220 words with short bullet points when helpful), expanding only if the user asks for comprehensive detail.
- ${responseLanguageHint} Always mirror the language/script the user wrote in if they switch languages (Tunisian Derja/Arabic, French, or English).

Tunisia-specific public health & legal context (cite only when relevant to the user's question):
- Office National de la Famille et de la Population (ONFP): free, confidential, youth-friendly clinics across all 24 Tunisian governorates for contraception, emergency contraception, pregnancy tests, and gynecological/counseling care (toll-free helpline: 80 100 344).
- STI/HIV anonymous and free testing: CDAG centers, ONFP, and ATL MST SIDA.
- Tunisian Organic Law n° 58 of 2017: criminalizes violence, sexual harassment, digital blackmail, and non-consensual intimate image sharing (revenge porn). 24/7 toll-free national helpline: 1899.
- Emergency care reminder: for urgent symptoms (severe pelvic pain, heavy bleeding, suspected STI symptoms, unprotected high-risk HIV exposure within 48h for PEP/TPE, or persistent sexual pain/dysfunction), include a brief, caring recommendation to consult a physician, gynecologist, urologist, sexologist, or ONFP center.${crisisDirective}`;

    // Sanitize conversation contents so it strictly starts with 'user' and alternates roles
    const rawHistory = Array.isArray(history) ? history.slice(-16) : [];
    const validContents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    for (const h of rawHistory) {
      const role: 'user' | 'model' = (h?.role === 'assistant' || h?.role === 'model') ? 'model' : 'user';
      if (typeof h?.text !== 'string' || !h.text.trim()) continue;
      const cleanText = h.text.trim().slice(0, 2000);
      if (validContents.length === 0 && role === 'model') continue;
      if (validContents.length > 0 && validContents[validContents.length - 1].role === role) {
        // Keep the latest message for that role so failed earlier turns don't desync user/model pairs
        validContents[validContents.length - 1] = { role, parts: [{ text: cleanText }] };
        continue;
      }
      validContents.push({ role, parts: [{ text: cleanText }] });
    }

    if (validContents.length > 0 && validContents[validContents.length - 1].role === 'user') {
      validContents.pop();
    }

    validContents.push({ role: 'user', parts: [{ text: cleanPrompt }] });

    const { text: reply, lastError } = await generateTextWithModelFallback(
      ai,
      validContents,
      systemInstruction
    );

    if (!reply) {
      if (crisis.triggered && crisis.category) {
        return res.json({
          reply: buildCrisisFallbackReply(crisis.category, lang),
          crisisProtocol: crisis,
        });
      }
      return sendGeminiAdvisorError(res, language, lastError);
    }

    res.json({ reply, crisisProtocol: crisis });
  } catch (error: any) {
    console.error('Unexpected /api/amel-advisor error:', error?.message || error);
    if (crisis.triggered && crisis.category) {
      return res.json({
        reply: buildCrisisFallbackReply(crisis.category, lang),
        crisisProtocol: crisis,
      });
    }
    res.status(500).json({
      error: getLocalizedAdvisorError(language, 'upstream'),
      code: 'UPSTREAM_ERROR',
    });
  }
});

// Bounded in-memory TTS audio cache to preserve daily TTS quota on repeated article reads
const ttsAudioCache = new Map<string, string>();
const MAX_TTS_CACHE_ENTRIES = 40;

// API Route: Text-To-Speech for Articles using gemini-3.8-flash-lite-tts
app.post('/api/articles/tts', async (req, res) => {
  const { text, language, voice } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Text is required for synthesis' });
  }

  const sanitizedText = text
    .replace(/\*\*|#|_|🔬/g, '')
    .trim();

  let voiceName = voice || 'Zephyr';
  if (!voice) {
    if (language === 'ar') voiceName = 'Kore';
    else if (language === 'en') voiceName = 'Puck';
    else voiceName = 'Zephyr';
  }

  const cacheKey = createHash('sha256')
    .update(`${language || 'fr'}:${voiceName}:${sanitizedText}`)
    .digest('hex');
  const cachedWav = ttsAudioCache.get(cacheKey);
  if (cachedWav) {
    ttsAudioCache.delete(cacheKey);
    ttsAudioCache.set(cacheKey, cachedWav);
    return res.json({ audio: cachedWav, cached: true });
  }

  const ai = getGenAI();
  if (!ai) {
    return res.json({
      fallback: true,
      audio: null,
      message: 'GEMINI_API_KEY non configurée. Bascule automatique vers le moteur SpeechSynthesis du navigateur.'
    });
  }

  try {
    const ttsResponse = await ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [{ parts: [{ text: `Synthesize clearly: ${sanitizedText}` }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName }
          }
        }
      }
    });

    const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('No audio data received from Gemini TTS model');
    }

    const pcmBuffer = Buffer.from(base64Audio, 'base64');
    const sampleRate = 24000;
    const header = Buffer.alloc(44);
    const dataLength = pcmBuffer.length;
    const fileLength = 36 + dataLength;

    header.write('RIFF', 0);
    header.writeUInt32LE(fileLength, 4);
    header.write('WAVE', 8);
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE(sampleRate * 2, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write('data', 36);
    header.writeUInt32LE(dataLength, 40);

    const wavBuffer = Buffer.concat([header, pcmBuffer]);
    const wavBase64 = wavBuffer.toString('base64');
    const dataUrl = `data:audio/wav;base64,${wavBase64}`;

    if (ttsAudioCache.size >= MAX_TTS_CACHE_ENTRIES) {
      const oldestKey = ttsAudioCache.keys().next().value;
      if (oldestKey) ttsAudioCache.delete(oldestKey);
    }
    ttsAudioCache.set(cacheKey, dataUrl);

    res.json({
      audio: dataUrl
    });
  } catch (err: any) {
    console.warn('TTS API warning (fallback navigateur):', err.message);
    res.json({
      fallback: true,
      audio: null,
      message: 'Erreur lors de la synthèse serveur, utilisation du moteur local.'
    });
  }
});

// API Route: Public browser Google Maps API key config (fallback if not set at Vite build time)
app.get('/api/config/maps', (_req, res) => {
  const apiKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ||
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
    '';
  res.json({ apiKey });
});

// ─── Sécurité API : Empêcher toute route /api/* de basculer vers le fallback HTML de Vite ───
app.use('/api', (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[API Error]', err);
  let status = Number(err?.status || 500);
  if (status === 403) status = 401;
  if (status === 502 || status === 503 || status === 504) status = 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
});

app.all('/api/*', (req, res) => {
  res.status(404).json({ error: `Route API ${req.method} ${req.path} introuvable` });
});

// Setup Vite Dev Server Middleware or Production Static Server
async function startServer() {
  try {
    let viteMiddlewares: any = null;
    let viteServer: any = null;
    let vitePromise: Promise<void> | null = null;

    if (process.env.NODE_ENV !== 'production') {
      // Defer requests to Vite middleware once initialized
      app.use(async (req, res, next) => {
        if (!viteMiddlewares && vitePromise) {
          try {
            await vitePromise;
          } catch (e) {
            return next(e);
          }
        }
        if (req.path === '/@vite/client' && viteServer) {
          try {
            const result = await viteServer.transformRequest('/@vite/client');
            if (result?.code) {
              const startMarker = 'const transport = normalizeModuleRunnerTransport(';
              const endMarker = 'let willUnload = false;';
              const startIdx = result.code.indexOf(startMarker);
              const endIdx = result.code.indexOf(endMarker);
              const patchedCode =
                startIdx !== -1 && endIdx > startIdx
                  ? result.code.slice(0, startIdx) +
                    'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });\n' +
                    result.code.slice(endIdx)
                  : result.code;
              res
                .status(200)
                .setHeader('Content-Type', 'application/javascript; charset=utf-8')
                .setHeader('Cache-Control', 'no-store')
                .send(patchedCode);
              return;
            }
          } catch {
            // Fall back to default Vite middleware on error
          }
        }
        if (viteMiddlewares) {
          return viteMiddlewares(req, res, next);
        }
        next();
      });

      vitePromise = createViteServer({
        server: {
          middlewareMode: true,
          allowedHosts: true,
          hmr: false,
        },
        appType: 'spa',
      }).then((vite) => {
        viteServer = vite;
        viteMiddlewares = vite.middlewares;
        console.log(`[DocSexprime] Vite middleware attached successfully`);
      });
    } else {
      const distPath = path.join(process.cwd(), 'dist');

      // Long-term immutable cache for hashed production assets (1 year)
      app.use(
        '/assets',
        express.static(path.join(distPath, 'assets'), {
          maxAge: '1y',
          immutable: true,
        })
      );

      // Static assets root with no-cache for SPA shell and PWA files
      app.use(
        express.static(distPath, {
          setHeaders: (res, filePath) => {
            if (
              filePath.endsWith('index.html') ||
              filePath.endsWith('sw.js') ||
              filePath.endsWith('registerSW.js') ||
              filePath.endsWith('manifest.webmanifest')
            ) {
              res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            } else if (filePath.match(/\.(webp|png|jpg|jpeg|svg|ico)$/)) {
              res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
            }
          },
        })
      );

      app.get('*', (_req, res) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }

    await initDataStore();
    await migrateLegacyCloudSql();
    await seedDatabase();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n  VITE v6.2.3  ready in 150 ms\n`);
      console.log(`  ➜  Local:   http://localhost:${PORT}/`);
      console.log(`  ➜  Network: http://0.0.0.0:${PORT}/`);
      console.log(`[DocSexprime Tunisia Server] Running on http://0.0.0.0:${PORT}\n`);
    });

    server.on('error', (err: any) => {
      console.error('[DocSexprime Server Error]', err);
    });

    if (vitePromise) {
      await vitePromise;
    }
  } catch (err) {
    console.error('Fatal error during startServer:', err);
    process.exit(1);
  }
}

startServer();
