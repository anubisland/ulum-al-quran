import { useMemo, useState } from 'react';

const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

// ربط: اختر سبباً ثم الآية المناسبة له
export default function Match({ q, onDone }) {
  const rights = useMemo(() => shuffle(q.pairs.map(p => p.right)), [q]);
  const [sel, setSel] = useState(null);
  const [links, setLinks] = useState({});
  const [wrong, setWrong] = useState(0);

  const pickRight = r => {
    if (sel === null) return;
    if (q.pairs[sel].right === r) {
      const next = { ...links, [sel]: r };
      setLinks(next);
      if (Object.keys(next).length === q.pairs.length) onDone(wrong === 0);
    } else setWrong(w => w + 1);
    setSel(null);
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-2">
        {q.pairs.map((p, i) => (
          <button key={p.left} disabled={links[i]} onClick={() => setSel(i)}
            className={`btn-ghost w-full !py-3 text-start text-sm ${links[i] ? 'bg-emerald-500/20' : sel === i ? 'bg-gold/30 ring-gold' : ''}`}>{p.left}</button>
        ))}
      </div>
      <div className="space-y-2">
        {rights.map(r => (
          <button key={r} disabled={Object.values(links).includes(r)} onClick={() => pickRight(r)}
            className={`btn-ghost ayah w-full !py-3 text-lg ${Object.values(links).includes(r) ? 'bg-emerald-500/20' : ''}`}>{r}</button>
        ))}
      </div>
      {wrong > 0 && <p className="col-span-2 text-center text-xs text-rose-500">محاولات خاطئة: {wrong}</p>}
    </div>
  );
}
