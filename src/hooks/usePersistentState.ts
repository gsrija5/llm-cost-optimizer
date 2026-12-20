"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage blocked (private mode, policy): behave as if empty
  }
}

/**
 * State that survives page reloads. The server render and the first client render both use
 * `fallback`, so there is no hydration mismatch; the saved value appears right after.
 * `parse` must return null for unusable data, in which case `fallback` is used.
 */
export function usePersistentState<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T | null,
) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );

  const value = useMemo(() => {
    if (raw === null) return fallback;
    try {
      return parse(JSON.parse(raw)) ?? fallback;
    } catch {
      return fallback;
    }
  }, [raw, fallback, parse]);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      let prev = fallback;
      try {
        const current = readRaw(key);
        if (current !== null) prev = parse(JSON.parse(current)) ?? fallback;
      } catch {
        /* keep fallback */
      }
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        /* quota or blocked storage: the in-memory UI still works for this session */
      }
      listeners.forEach((l) => l());
    },
    [key, fallback, parse],
  );

  return [value, setValue] as const;
}
