function resolveApiBase(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
  if (configured) return configured;
  // Inside Capacitor Android/iOS WebView (https://localhost or capacitor://localhost), route API to live Vercel backend
  if (
    typeof window !== 'undefined' &&
    ((window.location.hostname === 'localhost' && window.location.protocol === 'https:') ||
      window.location.protocol === 'capacitor:')
  ) {
    return 'https://jotno-sigma.vercel.app';
  }
  return '';
}

const API_BASE = resolveApiBase();

export function getStoredToken(): string | null {
  return localStorage.getItem('mj_token');
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem('mj_token', token);
  } else {
    localStorage.removeItem('mj_token');
  }
}

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;
  constructor(message: string, status: number, data: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function apiFetch<T = Record<string, unknown>>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    json = { error: text || 'Unexpected response' };
  }

  if (!res.ok) {
    throw new ApiError(String(json.error || `Request failed (${res.status})`), res.status, json);
  }
  return json as T;
}
