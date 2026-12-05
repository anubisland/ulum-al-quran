import { verse } from '../data/index.js';
import { wordDiff } from '../lib/diff.js';

function Line({ label, words, tone }) {
  return (
    <div className="rounded-xl bg-black/[.03] p-3 dark:bg-white/5">
      <div className="mb-1 text-xs font-semibold text-slate-500">{label}</div>
      <p className="ayah text-xl">
        {words.map((w, i) => (
          <span key={i} className={w.same ? '' : `rounded px-1 ${tone}`}>{w.word} </span>
        ))}
      </p>
    </div>
  );
}

// عرض متقابل لآيتين مع تلوين الكلمات المختلفة
export default function MutashabihDiff({ fromKey, toKey, note }) {
  const a = verse(fromKey), b = verse(toKey);
  const d = wordDiff(a.text, b.text);
  return (
    <div className="space-y-2">
      <Line label={`${a.surahName} : ${a.ayah}`} words={d.a} tone="bg-sky-500/20 text-sky-700 dark:text-sky-300" />
      <Line label={`${b.surahName} : ${b.ayah}`} words={d.b} tone="bg-amber-500/20 text-amber-700 dark:text-amber-300" />
      {note && <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">🧭 {note}</p>}
    </div>
  );
}
