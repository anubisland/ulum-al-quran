import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { MIRAJ_URL } from '../data/index.js';

// عنقود متشابهات مستورد من «معراج الإتقان»: الآيات مع تلوين مواضع الاختلاف، ونص المصدر
export default function ClusterCard({ cluster, currentKey }) {
  const [showSource, setShowSource] = useState(false);
  const verses = [...cluster.verses].sort((a, b) => (b.key === currentKey) - (a.key === currentKey));

  return (
    <div className="rounded-2xl ring-1 ring-gold/30 p-3">
      <div className="mb-2 flex flex-wrap gap-1">
        {cluster.types.map(t => <span key={t} className="chip bg-gold/15 text-gold">{t}</span>)}
        <span className="chip ms-auto bg-black/5 text-slate-500 dark:bg-white/10">من معراج الإتقان</span>
      </div>
      <div className="space-y-2">
        {verses.map(v => (
          <div key={v.key} className={`rounded-xl p-3 ${v.key === currentKey ? 'bg-sky-500/10' : 'bg-black/[.03] dark:bg-white/5'}`}>
            <div className="mb-1 text-xs font-semibold text-slate-500">{v.surahName} : {v.ayah}</div>
            <p className="ayah text-xl">
              {v.segments.map((s, i) => (
                <span key={i} className={s.diff ? 'rounded bg-amber-500/20 px-1 text-amber-700 dark:text-amber-300' : ''}>{s.t}</span>
              ))}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        {cluster.sources.length > 0 && (
          <button className="btn-ghost !px-3 !py-1 text-xs" onClick={() => setShowSource(s => !s)}>📚 {showSource ? 'إخفاء' : 'توجيه العلماء'}</button>
        )}
        <a className="btn-ghost !px-3 !py-1 text-xs" href={`${MIRAJ_URL}#${encodeURIComponent(cluster.id)}`} target="_blank" rel="noopener noreferrer">
          افتح في معراج الإتقان <ExternalLink size={12} />
        </a>
      </div>
      {showSource && cluster.sources.map((s, i) => (
        <blockquote key={i} className="mt-2 border-s-4 border-gold/50 ps-3 text-sm leading-7">
          {s.excerpt}
          <footer className="mt-1 text-xs text-slate-500">— {s.book}، {s.author}{s.vol ? `، ج${s.vol}` : ''}{s.page ? ` ص${s.page}` : ''}</footer>
        </blockquote>
      ))}
    </div>
  );
}
