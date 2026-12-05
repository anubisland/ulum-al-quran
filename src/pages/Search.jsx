import { useState } from 'react';
import { search } from '../data/index.js';
import { useProgress } from '../hooks/progress.jsx';
import { SectionTitle } from '../components/ui.jsx';

// بحث فوري يتجاهل التشكيل والهمزات، مع قائمة الآيات المحفوظة
export default function Search() {
  const [q, setQ] = useState('');
  const { bookmarks } = useProgress();
  const hits = search(q);

  return (
    <div>
      <SectionTitle sub="ابحث بكلمة من الآية أو معناها أو سبب نزولها — دون حاجة للتشكيل">البحث الذكي</SectionTitle>
      <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="مثال: تبينوا، الكوثر، أبو جهل…"
        className="card w-full p-4 text-lg outline-none focus:ring-2 focus:ring-gold" />
      <ul className="mt-4 space-y-2">
        {hits.map((h, i) => h.kind === 'ayah' ? (
          <li key={i}><a href={`#/mushaf/${h.surah.number}/${h.ayah.n}`} className="card block p-4 hover:ring-gold/40">
            <span className="text-xs text-gold">{h.surah.name} : {h.ayah.n}</span>
            <p className="ayah text-xl">{h.ayah.text || `سورة ${h.surah.name} — الآية ${h.ayah.n}`}</p></a></li>
        ) : (
          <li key={i}><a href={`#/lesson/${h.lesson.id}`} className="card block p-4">📘 درس: <b>{h.lesson.title}</b></a></li>
        ))}
        {q.length > 1 && !hits.length && <li className="text-center text-slate-400">لا نتائج</li>}
      </ul>
      {!q && bookmarks.length > 0 && (
        <>
          <SectionTitle>🔖 آياتي المحفوظة</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {bookmarks.map(k => { const [s, a] = k.split(':'); return <a key={k} href={`#/mushaf/${s}/${a}`} className="chip bg-gold/15 py-2 text-gold">{k}</a>; })}
          </div>
        </>
      )}
    </div>
  );
}
