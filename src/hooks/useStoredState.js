import { useEffect, useState } from 'react';

// حالة تُحفظ في localStorage وتُستعاد عند فتح التطبيق
export function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (err) { console.warn(`Could not persist ${key}:`, err); }
  }, [key, value]);
  return [value, setValue];
}
