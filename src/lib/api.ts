const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ?? '';

export function getApiUrl(path: string) {
  if (!rawApiBaseUrl) {
    return path;
  }

  const normalizedBase = rawApiBaseUrl.endsWith('/') ? rawApiBaseUrl.slice(0, -1) : rawApiBaseUrl;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function apiFetch(path: string, init?: RequestInit) {
  return fetch(getApiUrl(path), init);
}
