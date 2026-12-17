const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
const API_ROOT = rawBaseUrl.replace(/\/api\/v1$/, '');

async function requestInstagramJson(path, fallbackMessage) {
  const response = await fetch(`${API_ROOT}${path}`);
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
