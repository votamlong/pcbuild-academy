import type { PcLevelId, PcUserProfile } from '../types/pc';

const TOKEN_KEY = 'pcbuild_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export interface HealthStatus {
  ok: boolean;
  liveDb: boolean;
  mode: string;
}

let cachedHealth: HealthStatus | null = null;

export async function checkHealth(): Promise<HealthStatus> {
  if (cachedHealth) return cachedHealth;
  if (typeof window !== 'undefined' && (window.location.hostname.endsWith('.github.io') || window.location.protocol === 'file:')) {
    cachedHealth = { ok: true, liveDb: false, mode: 'static-fallback' };
    return cachedHealth;
  }
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      const data = await res.json();
      cachedHealth = { ok: true, liveDb: Boolean(data.liveDb), mode: data.mode || 'static-fallback' };
      return cachedHealth;
    }
  } catch {
    // ignore
  }
  cachedHealth = { ok: true, liveDb: false, mode: 'static-fallback' };
  return cachedHealth;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Lỗi máy chủ (${res.status})`);
  }
  return data as T;
}

export const pcApi = {
  login: (payload: { username: string; password: string }) =>
    apiFetch<{ token: string; user: PcUserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  register: (payload: { username: string; password: string; fullName: string; targetLevel: PcLevelId }) =>
    apiFetch<{ token: string; user: PcUserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiFetch<{ user: PcUserProfile }>('/api/auth/me'),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiFetch<{ message: string }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  syncProgress: (payload: {
    targetLevel?: PcLevelId;
    completeLessonId?: string;
    quizScore?: number;
    quizTotal?: number;
    xpGain?: number;
    labId?: string;
  }) =>
    apiFetch<{ user: PcUserProfile }>('/api/progress/sync', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getLearners: (levelFilter = '') =>
    apiFetch<{ learners: PcUserProfile[] }>(`/api/teacher/learners${levelFilter ? `?level=${levelFilter}` : ''}`),

  resetLearnerPassword: (id: number, newPassword: string) =>
    apiFetch<{ message: string }>(`/api/teacher/learners/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    }),

  async downloadCsvReport(levelFilter = '') {
    const token = getToken();
    const res = await fetch(`/api/teacher/export-csv${levelFilter ? `?level=${levelFilter}` : ''}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Không thể xuất CSV.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Bao-cao-PCBuild-Academy.csv';
    a.click();
    URL.revokeObjectURL(url);
  },
};
