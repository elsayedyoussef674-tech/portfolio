const API_BASE_URL = 'http://' + window.location.hostname + ':8000/api';

function readCookie(name: string): string | null {
  const prefix = name + '=';
  const cookie = document.cookie.split('; ').find((item) => item.startsWith(prefix));
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}

async function ensureCsrfCookie(): Promise<string> {
  const response = await fetch(API_BASE_URL + '/auth/csrf/', { method: 'GET', credentials: 'include' });
  if (!response.ok) throw new Error('Could not initialize secure session. Please refresh and try again.');
  const token = readCookie('csrftoken');
  if (!token) throw new Error('Security token unavailable. Please refresh and try again.');
  return token;
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = await ensureCsrfCookie();
    headers.set('X-CSRFToken', csrfToken);
    if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
  }
  const response = await fetch(API_BASE_URL + endpoint, {
    ...options, method, credentials: 'include', headers,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof payload.detail === 'string' ? payload.detail : JSON.stringify(payload);
    throw new Error(detail || ('API Error: ' + response.status + ' ' + response.statusText));
  }
  return payload as T;
}

export async function apiMutation<T>(endpoint: string, method: 'POST' | 'PATCH' | 'DELETE', body?: Record<string, unknown>): Promise<T> {
  return apiRequest<T>(endpoint, {
    method,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

async function authPost<T>(endpoint: string, body: Record<string, string>): Promise<T> {
  const csrfToken = await ensureCsrfCookie();
  const response = await fetch(API_BASE_URL + endpoint, {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.detail || 'The request could not be completed.');
  return payload as T;
}

export interface AdminSession { authenticated: boolean; username: string | null; }
export async function getAdminSession(): Promise<AdminSession> { return apiRequest<AdminSession>('/auth/session/'); }
export async function adminLogin(identifier: string, password: string): Promise<void> {
  await authPost<{ authenticated: boolean }>('/auth/login/', { identifier, password });
}
export async function adminLogout(): Promise<void> { await authPost<{ detail: string }>('/auth/logout/', {}); }
export async function requestPasswordReset(email: string): Promise<{ detail: string }> {
  return authPost<{ detail: string }>('/auth/password-reset/', { email });
}
export async function confirmPasswordReset(uid: string, token: string, newPassword: string): Promise<{ detail: string }> {
  return authPost<{ detail: string }>('/auth/password-reset/confirm/', { uid, token, new_password: newPassword });
}

export async function apiUpload<T>(endpoint: string, method: 'POST' | 'PATCH', formData: FormData): Promise<T> {
  const csrfToken = await ensureCsrfCookie();
  return apiRequest<T>(endpoint, {
    method,
    body: formData,
    headers: { 'X-CSRFToken': csrfToken },
  });
}
