import { useState } from 'react';
import { ayahsOf, getSurah, surahs } from '../data/index.js';
import { useProgress } from '../hooks/progress.jsx';
import { go } from '../hooks/useRoute.js';
import AyahSheet from '../components/AyahSheet.jsx';
import { TypeBadge } from '../components/ui.jsx';

const LAYERS = { gharib: ['غريب', 'bg-sky-500'], sabab: ['سبب نزول', 'bg-amber-500'], balagha: ['لطيفة', 'bg-fuchsia-500'], mutashabihat: ['متشابه', 'bg-emerald-500'] };
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toArabicDigits = n => String(n).replace(/\d/g, d => AR_DIGITS[d]);

function SurahHeader({ s }) {
  return (
    <div className="card mb-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-2xl font-bold text-emerald-deep dark:text-gold">سورة {s.name}</h2>
        <TypeBadge type={s.type} />
        <span className="chip bg-black/5 dark:bg-white/10">ترتيب النزول: {s.order}</span>
        <span className="chip bg-black/5 dark:bg-white/10">📍 {s.place}</span>
      </div>
      <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{s.summary}</p>
      <div className="mt-2 flex flex-wrap gap-1">{s.themes.map(t => <span key={t} className="chip bg-gold/15 text-gold">#{t}</span>)}</div>
    </div>
  );
}

export default function Mushaf({ params }) {
  const s = getSurah(params[0]) || surahs[0];
  const ayahs = ayahsOf(s);
  const [openN, setOpenN] = useState(Number(params[1]) || null);
  const { bookmarks } = useProgress();
  const open = ayahs.find(a => a.n === openN);

  return (
    <div>
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {surahs.map(x => (
          <button key={x.number} onClick={() => go(`mushaf/${x.number}`)}
            className={`btn shrink-0 ${x.number === s.number ? 'bg-emerald-deep text-white dark:bg-gold dark:text-slate-ink' : 'btn-ghost'}`}>{x.name}</button>
        ))}
      </div>
      <SurahHeader s={s} />
      <div className="mb-3 flex flex-wrap gap-3 text-xs text-slate-500">
        {Object.entries(LAYERS).map(([k, [label, color]]) => (
          <span key={k} className="flex items-center gap-1"><i className={`h-2 w-2 rounded-full ${color}`} />{label}</span>
        ))}
        <span>· اضغط أي آية لكشف طبقاتها</span>
      </div>
      <article className="card p-5 text-justify">
        {/* البسملة في الفاتحة هي الآية الأولى، والتوبة بلا بسملة */}
        {s.number !== 1 && s.number !== 9 && <p className="ayah mb-4 text-center text-2xl text-emerald-deep dark:text-gold">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</p>}
        <p className="ayah text-[1.6rem]">
          {ayahs.map(a => (
            <span key={a.n} role="button" tabIndex={0} onClick={() => setOpenN(a.n)} onKeyDown={e => e.key === 'Enter' && setOpenN(a.n)}
              className={`cursor-pointer rounded-lg px-0.5 transition hover:bg-gold/15 ${bookmarks.includes(a.key) ? 'bg-gold/10' : ''}`}>
              {a.text}
              <span className="relative mx-1 inline-flex items-center text-gold">
                ﴿{toArabicDigits(a.n)}﴾
                <span className="absolute -top-1 start-1/2 flex gap-0.5">
                  {Object.keys(LAYERS).filter(k => a.layers[k] || (k === 'mutashabihat' && a.layers.clusters)).map(k => <i key={k} className={`h-1.5 w-1.5 rounded-full ${LAYERS[k][1]}`} />)}
                </span>
              </span>{' '}
            </span>
          ))}
        </p>
      </article>
      {open && <AyahSheet key={open.key} ayah={open} surahName={s.name} onClose={() => setOpenN(null)} />}
    </div>
  );
}
