/**
 * Robust fetch utility with automatic multi-backend failover, retries, backoff, and JSON validation.
 * Supports primary + backup backend URLs (e.g. Render primary + Cloud Run / Koyeb fallback).
 */

function parseUrlList(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  return raw
    .split(/[\s,]+/)
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter((entry) => /^https?:\/\//i.test(entry));
}

const configuredUrls = Array.from(
  new Set([
    ...parseUrlList(import.meta.env.VITE_API_BASE_URL),
    ...parseUrlList(import.meta.env.VITE_API_FALLBACK_URL),
    ...parseUrlList(import.meta.env.VITE_API_FALLBACK_URLS),
  ])
);

const API_BASE_URLS: string[] = configuredUrls.length > 0 ? configuredUrls : [''];

export interface ActiveBackendInfo {
  index: number | null;
  url: string | null;
  reachable: boolean;
  updatedAt: number | null;
}

const INITIAL_ACTIVE_BACKEND: ActiveBackendInfo = {
  index: null,
  url: null,
  reachable: true,
  updatedAt: null,
};

let activeBackend: ActiveBackendInfo = INITIAL_ACTIVE_BACKEND;
const activeBackendListeners = new Set<() => void>();

function publishActiveBackend(next: ActiveBackendInfo) {
  if (
    activeBackend.index === next.index &&
    activeBackend.url === next.url &&
    activeBackend.reachable === next.reachable
  ) {
    return;
  }
  activeBackend = next;
  activeBackendListeners.forEach((listener) => listener());
}

export function getActiveBackendInfo(): ActiveBackendInfo {
  return activeBackend;
}

export function subscribeToActiveBackend(listener: () => void): () => void {
  activeBackendListeners.add(listener);
  return () => {
    activeBackendListeners.delete(listener);
  };
}

function resolveBackendIndex(targetUrl: string): number | null {
  if (API_BASE_URLS.length === 1) {
    if (!API_BASE_URLS[0]) return 0;
    return targetUrl.startsWith(API_BASE_URLS[0]) ? 0 : null;
  }
  const index = API_BASE_URLS.findIndex((base) => base && targetUrl.startsWith(base));
  return index >= 0 ? index : null;
}

function recordBackendSuccess(index: number, targetUrl: string) {
  let url = window.location.origin;
  try {
    url = new URL(targetUrl, window.location.origin).origin;
  } catch {}
  publishActiveBackend({ index, url, reachable: true, updatedAt: Date.now() });
}

function recordBackendFailure() {
  publishActiveBackend({ ...activeBackend, reachable: false, updatedAt: Date.now() });
}

function isHealthyApiResponse(path: string, response: Response): boolean {
  return response.status < 500 && !isHtmlApiFallback(path, response);
}

// Cooldown tracker so a downed primary does not add latency to every subsequent click
const FAILOVER_COOLDOWN_MS = 60_000;
const backendCooldownUntil = new Map<number, number>();

export function getApiBaseUrls(): string[] {
  return [...API_BASE_URLS];
}

export function apiUrl(path: string, baseOverride?: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const base = (baseOverride !== undefined ? baseOverride : API_BASE_URLS[0] || '').trim().replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

function getCandidateBackendIndices(): number[] {
  const now = Date.now();
  const ready: number[] = [];
  const coolingDown: number[] = [];

  for (let idx = 0; idx < API_BASE_URLS.length; idx++) {
    const until = backendCooldownUntil.get(idx) ?? 0;
    if (until <= now) {
      ready.push(idx);
    } else {
      coolingDown.push(idx);
    }
  }

  return [...ready, ...coolingDown];
}

function isHtmlApiFallback(path: string, response: Response): boolean {
  const contentType = response.headers.get('content-type') || '';
  return response.ok && path.includes('/api/') && contentType.includes('text/html');
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit | undefined,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const externalSignal = options?.signal;

  if (externalSignal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

/**
 * Performs a fetch across configured API backends in priority order, automatically
 * failing over to the backup backend on network/CORS errors, timeouts, 5xx errors,
 * or HTML SPA fallbacks.
 */
export async function apiFetch(
  path: string,
  options?: RequestInit,
  perAttemptTimeoutMs = 20_000
): Promise<Response> {
  if (/^https?:\/\//i.test(path) || API_BASE_URLS.length === 1) {
    const targetUrl = apiUrl(path);
    const index = resolveBackendIndex(targetUrl);
    try {
      const response = await fetchWithTimeout(targetUrl, options, perAttemptTimeoutMs);
      if (index !== null) {
        if (isHealthyApiResponse(path, response)) {
          recordBackendSuccess(index, targetUrl);
        } else {
          recordBackendFailure();
        }
      }
      return response;
    } catch (err) {
      if (index !== null) recordBackendFailure();
      throw err;
    }
  }

  // Instance-scoped admin diagnostics should target the primary backend only
  if (path.startsWith('/api/admin/')) {
    const targetUrl = apiUrl(path, API_BASE_URLS[0]);
    try {
      const response = await fetchWithTimeout(targetUrl, options, perAttemptTimeoutMs);
      if (isHealthyApiResponse(path, response)) {
        recordBackendSuccess(0, targetUrl);
      } else {
        recordBackendFailure();
      }
      return response;
    } catch (err) {
      recordBackendFailure();
      throw err;
    }
  }

  const hasAuthHeader = new Headers(options?.headers).has('authorization');
  const candidates = getCandidateBackendIndices();
  let lastError: any = null;
  let lastBadResponse: Response | null = null;

  for (let i = 0; i < candidates.length; i++) {
    const idx = candidates[i];
    const targetUrl = apiUrl(path, API_BASE_URLS[idx]);
    const isLastCandidate = i === candidates.length - 1;

    try {
      const response = await fetchWithTimeout(targetUrl, options, perAttemptTimeoutMs);

      // Never let a backup backend's 401/403 log out a valid session when primary failed
      if (hasAuthHeader && i > 0 && (response.status === 401 || response.status === 403)) {
        if (lastBadResponse) {
          if (!isHealthyApiResponse(path, lastBadResponse)) {
            recordBackendFailure();
          }
          return lastBadResponse;
        }
        if (lastError) throw lastError;
      }

      if (response.status >= 500 || response.status === 429 || isHtmlApiFallback(path, response)) {
        // Do not put a backend in global 60s cooldown on 429/503 transient AI quota or overload
        if (response.status !== 503 && response.status !== 429) {
          backendCooldownUntil.set(idx, Date.now() + FAILOVER_COOLDOWN_MS);
        }
        lastBadResponse = response;
        if (!isLastCandidate) {
          console.warn(`[API Failover] Backend ${API_BASE_URLS[idx]} returned ${response.status}; switching to backup.`);
          continue;
        }
        if (isHealthyApiResponse(path, response)) {
          recordBackendSuccess(idx, targetUrl);
        } else {
          recordBackendFailure();
        }
        return response;
      }

      backendCooldownUntil.delete(idx);
      recordBackendSuccess(idx, targetUrl);
      return response;
    } catch (err: any) {
      // Respect explicit caller cancellation (do not fail over if user/component aborted)
      if (options?.signal?.aborted) {
        throw err;
      }
      backendCooldownUntil.set(idx, Date.now() + FAILOVER_COOLDOWN_MS);
      lastError = err;
      if (!isLastCandidate) {
        console.warn(`[API Failover] Backend ${API_BASE_URLS[idx]} unreachable; switching to backup.`);
      }
    }
  }

  if (lastBadResponse) {
    if (!isHealthyApiResponse(path, lastBadResponse)) {
      recordBackendFailure();
    }
    return lastBadResponse;
  }
  recordBackendFailure();
  throw lastError || new Error(`All configured API backends failed for ${path}`);
}

export async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  retries = 5,
  delay = 800
): Promise<Response> {
  const effectiveRetries = API_BASE_URLS.length > 1 ? Math.min(retries, 2) : retries;
  let lastError: any = null;

  for (let i = 0; i < effectiveRetries; i++) {
    try {
      const response = await apiFetch(url, options);

      if (isHtmlApiFallback(url, response)) {
        lastError = new Error(`Received HTML fallback for API route ${url} (server is booting)`);
      } else if (response.ok) {
        return response;
      } else if (response.status >= 500) {
        lastError = new Error(`Server returned status ${response.status}`);
      } else {
        return response;
      }
    } catch (err: any) {
      if (options?.signal?.aborted) {
        throw err;
      }
      lastError = err;
    }

    if (i < effectiveRetries - 1) {
      const backoffDelay = delay * Math.pow(1.5, i);
      await new Promise((resolve) => setTimeout(resolve, backoffDelay));
    }
  }

  throw lastError || new Error(`Failed to fetch ${url} after ${effectiveRetries} attempts`);
}

/**
 * Robust JSON fetch utility that guarantees valid parsed JSON and retries/fails over cleanly.
 */
export async function fetchJsonWithRetry<T = any>(
  url: string,
  options?: RequestInit,
  retries = 5,
  delay = 800,
  perAttemptTimeoutMs = 20_000
): Promise<T> {
  const effectiveRetries = API_BASE_URLS.length > 1 ? Math.min(retries, 2) : retries;
  let lastError: any = null;

  for (let i = 0; i < effectiveRetries; i++) {
    try {
      const response = await apiFetch(
        url,
        {
          ...options,
          headers: {
            Accept: 'application/json',
            ...(options?.headers || {}),
          },
        },
        perAttemptTimeoutMs
      );

      const contentType = response.headers.get('content-type') || '';

      if (response.ok) {
        if (contentType.includes('text/html')) {
          lastError = new Error(`Received HTML instead of JSON for ${url} (server is booting)`);
        } else {
          const text = await response.text();
          const trimmed = text.trim();
          if (trimmed.startsWith('<')) {
            lastError = new Error(`Received HTML document instead of JSON for ${url}`);
          } else {
            try {
              return JSON.parse(trimmed) as T;
            } catch (jsonErr) {
              lastError = jsonErr;
            }
          }
        }
      } else if (response.status >= 500 || response.status === 429) {
        const text = await response.text().catch(() => '');
        let parsed: any = null;
        try {
          parsed = JSON.parse(text);
        } catch {}
        const err = new Error(parsed?.error || `Server returned status ${response.status}`) as Error & {
          status?: number;
          code?: string;
        };
        err.status = response.status;
        err.code = parsed?.code;
        if (
          parsed?.code === 'MISSING_API_KEY' ||
          parsed?.code === 'INVALID_API_KEY' ||
          parsed?.code === 'DAILY_QUOTA_EXCEEDED' ||
          ((parsed?.code === 'UPSTREAM_ERROR' || parsed?.code === 'RATE_LIMIT') && i >= 1)
        ) {
          throw err;
        }
        lastError = err;
      } else {
        const errorText = await response.text().catch(() => '');
        let parsed: any = null;
        try {
          parsed = JSON.parse(errorText);
        } catch {}
        const err = new Error(parsed?.error || `Client error ${response.status}`) as Error & {
          status?: number;
          code?: string;
        };
        err.status = response.status;
        err.code = parsed?.code;
        throw err;
      }
    } catch (err: any) {
      if (
        options?.signal?.aborted ||
        (err?.status && err.status < 500 && err.status !== 429) ||
        err?.code === 'MISSING_API_KEY' ||
        err?.code === 'INVALID_API_KEY' ||
        err?.code === 'DAILY_QUOTA_EXCEEDED' ||
        ((err?.code === 'UPSTREAM_ERROR' || err?.code === 'RATE_LIMIT') && i >= 1)
      ) {
        throw err;
      }
      lastError = err;
    }

    if (i < effectiveRetries - 1) {
      const backoffDelay = delay * Math.pow(1.5, i);
      await new Promise((resolve) => setTimeout(resolve, backoffDelay));
    }
  }

  throw lastError || new Error(`Failed to fetch JSON from ${url} after ${effectiveRetries} attempts`);
}
