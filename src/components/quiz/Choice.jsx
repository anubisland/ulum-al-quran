import { useState } from 'react';
import MutashabihDiff from '../MutashabihDiff.jsx';

// سؤال اختيار من متعدد؛ ونوع «spot» يعرض قبله مقارنة بين آيتين
export default function Choice({ q, onDone }) {
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;
  const pick = i => { if (answered) return; setPicked(i); onDone(i === q.answer); };

  return (
    <div className="space-y-2">
      {q.type === 'spot' && <div className="mb-3"><MutashabihDiff fromKey={q.a} toKey={q.b} /></div>}
      {q.options.map((o, i) => {
        const state = !answered ? '' : i === q.answer ? 'bg-emerald-500/20 ring-emerald-500' : i === picked ? 'bg-rose-500/20 ring-rose-500' : 'opacity-50';
        return <button key={o} onClick={() => pick(i)} className={`btn-ghost w-full justify-start !py-3 text-start ${state}`}>{o}</button>;
      })}
    </div>
  );
}
