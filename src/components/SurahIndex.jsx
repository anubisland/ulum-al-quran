import { useState } from 'react';
import { chapters, plain, surahs } from '../data/index.js';
import { SectionTitle, TypeBadge } from './ui.jsx';

const CURATED = new Set(surahs.map(s => s.number));
const FILTERS = [['all', 'الكل'], ['مكية', 'المكية'], ['مدنية', 'المدنية'], ['curated', 'طبقات كاملة ✨']];

// فهرس المصحف: السور الـ114 مع بحث وتصفية
export default function SurahIndex() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const needle = plain(q.trim());
  const list = chapters.filter(c =>
    (filter === 'all' || c.type === filter || (filter === 'curated' && CURATED.has(c.number))) &&
    (!needle || plain(c.name).includes(needle) || String(c.number) === q.trim()));

  return (
    <div>
      <SectionTitle sub="114 سورة بالنص العثماني الموثّق، مع التفسير الميسّر والمتشابهات لكل آية">المصحف التفاعلي</SectionTitle>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث باسم السورة أو رقمها…"
        className="card mb-3 w-full p-3 outline-none focus:ring-2 focus:ring-gold" />
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {FILTERS.map(([id, label]) => (
          <button key={id} onClick={() => setFilter(id)}
            className={`btn shrink-0 !py-1.5 text-sm ${filter === id ? 'bg-emerald-deep text-white dark:bg-gold dark:text-slate-ink' : 'btn-ghost'}`}>{label}</button>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {list.map(c => (
          <li key={c.number}>
            <a href={`#/mushaf/${c.number}`} className="card flex items-center gap-3 p-3 hover:ring-gold/40">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-deep text-sm font-bold text-gold">{c.number}</span>
              <span className="min-w-0 flex-1">
                <b className="block">سورة {c.name} {CURATED.has(c.number) && <span title="طبقات كاملة مراجَعة">✨</span>}</b>
                <span className="text-xs text-slate-500">{c.verses} آية · ترتيب النزول {c.order}</span>
              </span>
              <TypeBadge type={c.type} />
            </a>
          </li>
        ))}
        {!list.length && <li className="py-6 text-center text-slate-400">لا توجد سورة بهذا الاسم</li>}
      </ul>
    </div>
  );
}
