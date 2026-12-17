import React, { createContext } from 'react';

const HMR_CONTEXT_REGISTRY_KEY = Symbol.for('oyopasal.hmr.contexts');

/**
 * Creates a React Context whose identity is preserved across Vite HMR module reloads
 * in development so mounted Providers and hot-updated Consumers never split instances.
 */
export function createHmrContext<T>(
  key: string,
  defaultValue: T | undefined = undefined,
  options?: { persistAcrossReloads?: boolean }
): React.Context<T | undefined> {
  const hasHot =
    (typeof import.meta !== 'undefined' && Boolean((import.meta as { hot?: unknown }).hot)) ||
    Boolean(options?.persistAcrossReloads);
  if (hasHot && typeof globalThis !== 'undefined') {
    const g = globalThis as Record<symbol, Map<string, React.Context<any>>>;
    if (!g[HMR_CONTEXT_REGISTRY_KEY]) {
      g[HMR_CONTEXT_REGISTRY_KEY] = new Map();
    }
    const existing = g[HMR_CONTEXT_REGISTRY_KEY].get(key);
    if (existing) {
      return existing as React.Context<T | undefined>;
    }
    const created = createContext<T | undefined>(defaultValue);
    g[HMR_CONTEXT_REGISTRY_KEY].set(key, created);
    return created;
  }
  return createContext<T | undefined>(defaultValue);
}
