/**
 * Robust fetch utility with automatic retries, backoff, and JSON validation.
 * Prevents transient "Failed to fetch" or HTML fallback errors during cold-starts or server compilation.
 */

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const base = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  retries = 5,
  delay = 800
): Promise<Response> {
  const resolvedUrl = apiUrl(url);
  let lastError: any = null;

  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(resolvedUrl, options);
      const contentType = response.headers.get('content-type') || '';

      // If an API endpoint returns HTML (status 200 SPA fallback during server boot), retry!
      if (resolvedUrl.includes('/api/') && contentType.includes('text/html')) {
        lastError = new Error(`Received HTML fallback for API route ${resolvedUrl} (server is booting)`);
      } else if (response.ok) {
        return response;
      } else if (response.status >= 500) {
        lastError = new Error(`Server returned status ${response.status}`);
      } else {
        // For 4xx errors, return response as-is (client-side error)
        return response;
      }
    } catch (err: any) {
      lastError = err;
    }

    // Wait before retrying (exponential backoff)
    const backoffDelay = delay * Math.pow(1.5, i);
    await new Promise((resolve) => setTimeout(resolve, backoffDelay));
  }

  throw lastError || new Error(`Failed to fetch ${resolvedUrl} after ${retries} attempts`);
}

/**
 * Robust JSON fetch utility that guarantees valid parsed JSON and retries if an HTML fallback is returned.
 */
export async function fetchJsonWithRetry<T = any>(
  url: string,
  options?: RequestInit,
  retries = 5,
  delay = 800
): Promise<T> {
  const resolvedUrl = apiUrl(url);
  let lastError: any = null;

  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(resolvedUrl, {
        ...options,
        headers: {
          'Accept': 'application/json',
          ...(options?.headers || {}),
        },
      });

      const contentType = response.headers.get('content-type') || '';

      if (response.ok) {
        if (contentType.includes('text/html')) {
          lastError = new Error(`Received HTML instead of JSON for ${resolvedUrl} (server is booting)`);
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
      } else if (response.status >= 500) {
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
        // Do not retry non-transient server-reported errors
        if (
          parsed?.code === 'MISSING_API_KEY' ||
          parsed?.code === 'INVALID_API_KEY' ||
          parsed?.code === 'UPSTREAM_ERROR'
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
      // Immediately propagate 4xx client errors or non-retryable server error codes
      if (
        (err?.status && err.status < 500) ||
        err?.code === 'MISSING_API_KEY' ||
        err?.code === 'INVALID_API_KEY' ||
        err?.code === 'UPSTREAM_ERROR'
      ) {
        throw err;
      }
      lastError = err;
    }

    const backoffDelay = delay * Math.pow(1.5, i);
    await new Promise((resolve) => setTimeout(resolve, backoffDelay));
  }

  throw lastError || new Error(`Failed to fetch JSON from ${url} after ${retries} attempts`);
}
