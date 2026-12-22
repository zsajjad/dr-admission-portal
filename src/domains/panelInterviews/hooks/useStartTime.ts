import { useCallback, useEffect, useState } from 'react';

const KEY = 'panelInterviews.startTime';

/** A start time entered on an earlier evening is ignored after this */
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

const read = (): number | null => {
  try {
    const raw = window.localStorage.getItem(KEY);
    const at = raw ? Date.parse(raw) : NaN;
    if (Number.isNaN(at) || Date.now() - at > MAX_AGE_MS) return null;
    return at;
  } catch {
    return null;
  }
};

/**
 * The evening's start time the admin entered, kept in this browser's localStorage. The 3-hour limit runs from it
 * instead of from the first answer. Entries older than 12 hours are dropped, so tomorrow starts clean.
 */
export function useStartTime() {
  const [startAt, setStartAtState] = useState<number | null>(null);

  useEffect(() => {
    setStartAtState(read());
    const onStorage = (e: StorageEvent) => e.key === KEY && setStartAtState(read());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setStartAt = useCallback((at: number | null) => {
    try {
      if (at == null) window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, new Date(at).toISOString());
    } catch {
      // Private mode or storage full: keep it for this visit only
    }
    setStartAtState(at);
  }, []);

  return { startAt, setStartAt };
}
