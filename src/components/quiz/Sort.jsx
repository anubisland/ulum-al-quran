import { useState } from 'react';
import { motion } from 'framer-motion';

// تصنيف: اسحب البطاقة إلى الصندوق، أو المسها ثم المس الصندوق (أسهل على الجوال)
export default function Sort({ q, onDone }) {
  const [placed, setPlaced] = useState({});
  const [held, setHeld] = useState(null);
  const [checked, setChecked] = useState(false);
  const left = q.items.filter(it => !placed[it.label]);

  const drop = (label, bin) => { setPlaced(p => ({ ...p, [label]: bin })); setHeld(null); };
  const check = () => { setChecked(true); onDone(q.items.every(it => placed[it.label] === it.bin)); };

  return (
    <div>
      <div className="mb-3 flex min-h-12 flex-wrap gap-2">
        {left.map(it => (
          <motion.button key={it.label} layout draggable onDragStart={e => e.dataTransfer.setData('text', it.label)}
            onClick={() => setHeld(it.label)} className={`chip cursor-grab py-2 text-sm ${held === it.label ? 'bg-gold text-slate-ink' : 'bg-black/5 dark:bg-white/10'}`}>{it.label}</motion.button>
        ))}
        {!left.length && !checked && <button className="btn-primary w-full" onClick={check}>تحقّق</button>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {q.bins.map(bin => (
          <div key={bin} onDragOver={e => e.preventDefault()} onDrop={e => drop(e.dataTransfer.getData('text'), bin)}
            onClick={() => held && drop(held, bin)}
            className={`min-h-32 rounded-2xl border-2 border-dashed p-3 transition ${held ? 'border-gold bg-gold/5' : 'border-black/10 dark:border-white/15'}`}>
            <h4 className="mb-2 text-center font-bold">{bin}</h4>
            <div className="flex flex-wrap gap-1">
              {q.items.filter(it => placed[it.label] === bin).map(it => {
                const tone = !checked ? 'bg-black/5 dark:bg-white/10' : it.bin === bin ? 'bg-emerald-500/25' : 'bg-rose-500/25';
                return <button key={it.label} disabled={checked} onClick={e => { e.stopPropagation(); setPlaced(p => { const n = { ...p }; delete n[it.label]; return n; }); }} className={`chip ${tone}`}>{it.label}</button>;
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
