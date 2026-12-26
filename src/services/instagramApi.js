import { createFetchError } from './fetchError.js';

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
const API_ROOT = rawBaseUrl.replace(/\/api\/v1$/, '');

export function resolveInstagramMediaUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/api/')) {
    return `${API_ROOT}${trimmed}`;
  }
  return trimmed;
}

async function requestInstagramJson(path, fallbackMessage) {
  let response;
  try {
    response = await fetch(`${API_ROOT}${path}`);
  } catch (err) {
    throw await createFetchError(
      err,
      API_ROOT || (typeof window !== 'undefined' ? window.location.origin : ''),
    );
  }
  const json = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(json?.error?.message || json?.error || `${fallbackMessage} (${response.status})`);
  }

  return json;
}

export function fetchInstagramPosts(limit = 5) {
  const qs = new URLSearchParams({ limit: String(limit) }).toString();
  return requestInstagramJson(`/api/instagram/posts?${qs}`, 'Gagal memuat galeri Instagram');
}

export function fetchInstagramProfile() {
  return requestInstagramJson('/api/instagram/profile', 'Gagal memuat profil Instagram');
}
