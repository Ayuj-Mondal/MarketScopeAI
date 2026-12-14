export type DataMode = 'mock' | 'api';

const SETTINGS_STORAGE_KEY = 'marketscope_settings_v1';

export function getApiConfig(): { baseUrl: string; mode: DataMode } {
  const envBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
  const envMode: DataMode = import.meta.env.VITE_DATA_MODE === 'api' ? 'api' : 'mock';

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        baseUrl: parsed.apiBaseUrl || envBaseUrl,
        mode: parsed.dataMode === 'api' ? 'api' : envMode,
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return { baseUrl: envBaseUrl, mode: envMode };
}

export class ApiClientError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Provisional HTTP client for future FastAPI backend integration.
 * Teammates can map their finalized FastAPI route paths inside the service modules
 * without modifying any UI components.
 */
export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const { baseUrl } = getApiConfig();
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${normalizedBase}${normalizedPath}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Request failed with status ${response.status}`;
      try {
        const body = await response.json();
        detail = body?.detail || body?.message || detail;
      } catch {
        // Keep status message
      }
      throw new ApiClientError(detail, response.status);
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError('Backend request timed out.', 408, 'TIMEOUT');
    }
    throw new ApiClientError(
      'Unable to reach backend API. Verify the FastAPI server is running or switch to Demo Mode in Settings.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}
