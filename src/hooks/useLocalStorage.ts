import { useCallback, useEffect, useRef, useState } from 'react';

/** Typed, crash-safe localStorage state (works even in private mode). */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or private mode — keep working in memory */
    }
  }, [key, value]);
  return [value, setValue] as const;
}

/** A Set<string> persisted as an array. */
export function useStoredSet(key: string) {
  const [arr, setArr] = useLocalStorage<string[]>(key, []);
  const has = useCallback((id: string) => arr.includes(id), [arr]);
  const toggle = useCallback(
    (id: string, force?: boolean) =>
      setArr((prev) => {
        const on = force ?? !prev.includes(id);
        if (on) return prev.includes(id) ? prev : [...prev, id];
        return prev.filter((x) => x !== id);
      }),
    [setArr],
  );
  return { list: arr, has, toggle, clear: () => setArr([]) };
}
