import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getChapter, loadSurah } from '../data/index.js';
import { useProgress } from '../hooks/progress.jsx';
import AyahSheet from '../components/AyahSheet.jsx';
import SurahIndex from '../components/SurahIndex.jsx';
import { TypeBadge } from '../components/ui.jsx';

const LAYERS = { gharib: ['غريب', 'bg-sky-500'], sabab: ['سبب نزول', 'bg-amber-500'], balagha: ['لطيفة', 'bg-fuchsia-500'], mutashabihat: ['متشابه', 'bg-emerald-500'] };
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toArabicDigits = n => String(n).replace(/\d/g, d => AR_DIGITS[d]);
const hasLayer = (layers, k) => Boolean(layers[k] || (k === 'mutashabihat' && layers.clusters));

function SurahHeader({ s }) {
  return (
    <div className="card mb-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-2xl font-bold text-emerald-deep dark:text-gold">سورة {s.name}</h2>
        <TypeBadge type={s.type} />
        <span className="chip bg-black/5 dark:bg-white/10">{s.verses} آية</span>
        <span className="chip bg-black/5 dark:bg-white/10">ترتيب النزول: {s.order}</span>
        {s.place && <span className="chip bg-black/5 dark:bg-white/10">📍 {s.place}</span>}
      </div>
      {s.summary && <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{s.summary}</p>}
      {s.themes && <div className="mt-2 flex flex-wrap gap-1">{s.themes.map(t => <span key={t} className="chip bg-gold/15 text-gold">#{t}</span>)}</div>}
      {!s.curated && <p className="mt-2 text-xs text-slate-500">في هذه السورة: التفسير الميسّر والمتشابهات لكل آية. طبقات الغريب وأسباب النزول واللطائف المراجَعة تُضاف تباعاً.</p>}
    </div>
  );
}

function SurahNav({ n }) {
  const prev = getChapter(n - 1), next = getChapter(n + 1);
  return (
    <div className="mb-4 flex items-center gap-2">
      <a href="#/mushaf" className="btn-ghost !px-3 text-sm">☰ الفهرس</a>
      {prev && <a href={`#/mushaf/${prev.number}`} className="btn-ghost ms-auto !px-3 text-sm"><ChevronRight size={16} />{prev.name}</a>}
      {next && <a href={`#/mushaf/${next.number}`} className={`btn-ghost !px-3 text-sm ${prev ? '' : 'ms-auto'}`}>{next.name}<ChevronLeft size={16} /></a>}
    </div>
  );
}

function useSurah(n) {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    loadSurah(n)
      .then(surah => live && setState({ status: 'ready', surah }))
      .catch(error => { console.error('Failed to load surah', n, error); if (live) setState({ status: 'error' }); });
    return () => { live = false; };
  }, [n]);
  return state;
}

function SurahView({ n, initialAyah }) {
  const state = useSurah(n);
  const [openN, setOpenN] = useState(initialAyah);
  const { bookmarks } = useProgress();

  if (state.status === 'loading') return <p className="py-16 text-center text-slate-400">جارٍ تحميل السورة…</p>;
  if (state.status === 'error') return (
    <div className="card p-6 text-center">
      <p>تعذّر تحميل السورة. تحقّق من اتصالك بالإنترنت ثم أعد المحاولة.</p>
      <button className="btn-primary mt-3" onClick={() => location.reload()}>إعادة المحاولة</button>
    </div>
  );

  const s = state.surah;
  const open = s.ayahs.find(a => a.n === openN);
  return (
    <div>
      <SurahNav n={s.number} />
      <SurahHeader s={s} />
      <div className="mb-3 flex flex-wrap gap-3 text-xs text-slate-500">
        {Object.entries(LAYERS).map(([k, [label, color]]) => (
          <span key={k} className="flex items-center gap-1"><i className={`h-2 w-2 rounded-full ${color}`} />{label}</span>
        ))}
        <span>· اضغط أي آية لتفسيرها وطبقاتها</span>
      </div>
      <article className="card p-5 text-justify">
        {/* البسملة في الفاتحة هي الآية الأولى، والتوبة بلا بسملة */}
        {s.number !== 1 && s.number !== 9 && <p className="ayah mb-4 text-center text-2xl text-emerald-deep dark:text-gold">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</p>}
        <p className="ayah text-[1.6rem]">
          {s.ayahs.map(a => (
            <span key={a.n} role="button" tabIndex={0} onClick={() => setOpenN(a.n)} onKeyDown={e => e.key === 'Enter' && setOpenN(a.n)}
              className={`cursor-pointer rounded-lg px-0.5 transition hover:bg-gold/15 ${bookmarks.includes(a.key) ? 'bg-gold/10' : ''}`}>
              {a.text}
              <span className="relative mx-1 inline-flex items-center text-gold">
                ﴿{toArabicDigits(a.n)}﴾
                <span className="absolute -top-1 start-1/2 flex gap-0.5">
                  {Object.keys(LAYERS).filter(k => hasLayer(a.layers, k)).map(k => <i key={k} className={`h-1.5 w-1.5 rounded-full ${LAYERS[k][1]}`} />)}
                </span>
              </span>{' '}
            </span>
          ))}
        </p>
      </article>
      <SurahNav n={s.number} />
      {open && <AyahSheet key={open.key} ayah={open} surahName={s.name} onClose={() => setOpenN(null)} />}
    </div>
  );
}

export default function Mushaf({ params }) {
  const n = Number(params[0]);
  if (!getChapter(n)) return <SurahIndex />;
  // المفتاح يشمل الآية حتى يفتح رابطٌ لآية أخرى في السورة نفسها لوحتَها
  return <SurahView key={`${n}:${params[1] ?? ''}`} n={n} initialAyah={Number(params[1]) || null} />;
}
