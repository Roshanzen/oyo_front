export interface NormalizedPaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
  [key: string]: unknown;
}

/**
 * Coerce any runtime value into a safe array, returning `[]` for undefined, null, or non-arrays.
 */
export function toSafeArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

/**
 * Extract an array from either a raw array response or a DRF/envelope `{ results | data }` payload.
 */
export function extractResultsArray<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[];
  }
  if (response && typeof response === 'object') {
    const obj = response as Record<string, unknown>;
    if (Array.isArray(obj.results)) {
      return obj.results as T[];
    }
    if (Array.isArray(obj.data)) {
      return obj.data as T[];
    }
    if (obj.data && typeof obj.data === 'object') {
      const nested = obj.data as Record<string, unknown>;
      if (Array.isArray(nested.results)) {
        return nested.results as T[];
      }
    }
  }
  return [];
}

/**
 * Normalize a paginated or array API response so `results` is guaranteed to be an array.
 */
export function normalizePaginatedResponse<T, R extends object = NormalizedPaginatedResponse<T>>(
  response: unknown
): R & { count: number; next: string | null; previous: string | null; results: T[] } {
  const results = extractResultsArray<T>(response);
  const base =
    response && typeof response === 'object' && !Array.isArray(response)
      ? (response as Record<string, unknown>)
      : {};
  const count = typeof base.count === 'number' ? base.count : results.length;
  const next = typeof base.next === 'string' || base.next === null ? base.next : null;
  const previous = typeof base.previous === 'string' || base.previous === null ? base.previous : null;

  return {
    ...(base as R),
    count,
    next,
    previous,
    results,
  };
}
