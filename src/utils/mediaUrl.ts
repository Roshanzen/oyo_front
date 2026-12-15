import { ENVIRONMENT } from '../config/environment';

/**
 * Clean inline SVG placeholder returned when an image URL is missing or fails to load.
 * Self-contained data URL avoids any extra network request or 404 console noise.
 */
export const MEDIA_FALLBACK_PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none">' +
      '<rect width="200" height="200" rx="24" fill="#F1F5F9"/>' +
      '<path d="M56 138l28-32a8 8 0 0 1 12 0l22 24 14-15a8 8 0 0 1 12 0l20 23H56z" fill="#CBD5E1"/>' +
      '<circle cx="76" cy="76" r="14" fill="#CBD5E1"/>' +
    '</svg>'
  );

function getApiOrigin(apiBaseOverride?: string): string {
  const apiBase = apiBaseOverride ?? ENVIRONMENT.API_BASE_URL ?? '';
  if (typeof apiBase === 'string' && (apiBase.startsWith('http://') || apiBase.startsWith('https://'))) {
    try {
      return new URL(apiBase).origin;
    } catch {
      return '';
    }
  }
  return '';
}

/**
 * Normalizes product, cart, store, and upload image URLs:
 * - Empty/null -> returns local SVG fallback placeholder image.
 * - `http://` or `https://` -> returned directly.
 * - `uploads/...` or `/uploads/...` (without `/media/`) -> prepends `${API_ORIGIN}/media/`.
 * - `media/...` or `/media/...` -> prepends `${API_ORIGIN}/`.
 */
export function resolveMediaUrl(url?: string | null, apiBaseOverride?: string): string {
  if (!url || typeof url !== 'string') {
    return MEDIA_FALLBACK_PLACEHOLDER;
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return MEDIA_FALLBACK_PLACEHOLDER;
  }

  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  const origin = getApiOrigin(apiBaseOverride);
  const cleanRelative = trimmed.replace(/^\/+/, '');

  if (cleanRelative.startsWith('uploads/') || cleanRelative.startsWith('documents/')) {
    return origin ? `${origin}/media/${cleanRelative}` : `/media/${cleanRelative}`;
  }

  if (cleanRelative.startsWith('media/')) {
    return origin ? `${origin}/${cleanRelative}` : `/${cleanRelative}`;
  }

  return trimmed.startsWith('/') ? (origin ? `${origin}${trimmed}` : trimmed) : (origin ? `${origin}/${trimmed}` : `/${trimmed}`);
}

/**
 * Like `resolveMediaUrl`, but returns `null` instead of placeholder when no URL is configured.
 * Useful for optional banners/avatars that render icon fallbacks instead of an `<img>`.
 */
export function resolveOptionalMediaUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return null;
  }
  const resolved = resolveMediaUrl(url);
  return resolved === MEDIA_FALLBACK_PLACEHOLDER ? null : resolved;
}

/**
 * Safe `onError` handler that swaps broken historical URLs to the clean placeholder
 * while clearing `onerror` to prevent infinite loops.
 */
export function handleMediaImageError(e: { currentTarget: HTMLImageElement }): void {
  const img = e.currentTarget;
  img.onerror = null;
  if (img.src !== MEDIA_FALLBACK_PLACEHOLDER) {
    img.src = MEDIA_FALLBACK_PLACEHOLDER;
  }
}
