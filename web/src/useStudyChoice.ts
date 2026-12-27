import { useEffect, useState } from 'react';

type Choice = string | number | boolean | null;
const prefix = 'medical-emc-atlas.study.1:' + import.meta.env.BASE_URL + ':';
const memory = new Map<string, string | null>();

// Seed the destination of an explicit in-app jump before its component mounts.
// Its own hook validates and saves the value, just like a user selection.
export function initialChoice(key: string, value: Choice) {
  memory.set(prefix + key, value === null ? null : String(value));
}

// Persist only known UI choices, never search text, standard content or live
// readings. A removed mode or component must not break a later release.
export function useStudyChoice<T extends Choice>(key: string, fallback: T, options: readonly T[]) {
  const storageKey = prefix + key;
  const [value, setValue] = useState<T>(() => {
    let raw = memory.get(storageKey);
    if (raw === undefined) {
      try { raw = localStorage.getItem(storageKey); } catch { return fallback; }
    }
    return options.find(option => String(option) === raw) ?? fallback;
  });

  useEffect(() => {
    try {
      if (value === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, String(value));
      memory.delete(storageKey);
    } catch {
      // Preserve choices when navigating in a storage-restricted webview.
      memory.set(storageKey, value === null ? null : String(value));
    }
  }, [storageKey, value]);

  return [value, setValue] as const;
}
