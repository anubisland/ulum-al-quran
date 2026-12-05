import { useEffect, useState } from 'react';

// توجيه بسيط بالـ hash ليعمل على GitHub Pages دون إعدادات خادم
const read = () => window.location.hash.replace(/^#\/?/, '').split('/');

export function useRoute() {
  const [parts, setParts] = useState(read);
  useEffect(() => {
    const onChange = () => { setParts(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return parts;
}

export const go = path => { window.location.hash = `/${path}`; };
