const PLACEHOLDER_PHONE_DIGITS = new Set([
  '9800000000',
  '0000000000',
  '015544332',
  '15544332',
  '9779800000000',
  '97715544332',
]);

/**
 * Normalizes a saved Nepal phone number into digits without country code (+977).
 * Rejects empty strings and known fake placeholder numbers.
 */
export function normalizeNepalPhone(rawPhone?: string | null): string | null {
  if (!rawPhone || typeof rawPhone !== 'string') return null;
  const digits = rawPhone.replace(/[^0-9]/g, '');
  if (!digits || PLACEHOLDER_PHONE_DIGITS.has(digits)) return null;

  let local = digits;
  if (local.startsWith('977') && local.length >= 10) {
    local = local.slice(3);
  }
  local = local.replace(/^0+(?=\d{8,})/, '');
  if (!local || local.length < 7 || PLACEHOLDER_PHONE_DIGITS.has(local)) {
    return null;
  }
  return local;
}

/**
 * Strict validator for Nepal 10-digit customer mobile numbers (98XXXXXXXX / 97XXXXXXXX).
 */
export function isValidNepalMobile(rawPhone?: string | null): boolean {
  const local = normalizeNepalPhone(rawPhone);
  return Boolean(local && /^(98|97)\d{8}$/.test(local));
}

/**
 * Formats a normalized phone for display as `+977 98X-XXXXXXX` (or `+977 <number>`).
 */
export function formatNepalPhoneDisplay(rawPhone?: string | null): string | null {
  const local = normalizeNepalPhone(rawPhone);
  if (!local) return null;
  if (local.length === 10) {
    return `+977 ${local.slice(0, 3)}-${local.slice(3)}`;
  }
  return `+977 ${local}`;
}

/**
 * Builds a clean `tel:+977<digits>` href, or null when no real phone is on file.
 */
export function getTelHref(rawPhone?: string | null): string | null {
  const local = normalizeNepalPhone(rawPhone);
  if (!local) return null;
  return `tel:+977${local}`;
}

/**
 * Builds a WhatsApp link `https://wa.me/977<digits>` (no +, spaces, or hyphens).
 */
export function getWhatsAppHref(rawPhone?: string | null, message?: string): string | null {
  const local = normalizeNepalPhone(rawPhone);
  if (!local) return null;
  const base = `https://wa.me/977${local}`;
  if (message && message.trim()) {
    return `${base}?text=${encodeURIComponent(message)}`;
  }
  return base;
}
