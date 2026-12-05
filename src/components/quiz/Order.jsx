import { useState } from 'react';
import { Reorder } from 'framer-motion';
import { GripVertical } from 'lucide-react';

// ترتيب: اسحب العناصر لترتيبها زمنياً
export default function Order({ q, onDone }) {
  const [items, setItems] = useState(() => [...q.items].reverse());
  const [checked, setChecked] = useState(false);
  const check = () => { setChecked(true); onDone(items.every((it, i) => it === q.items[i])); };

  return (
    <div>
      <Reorder.Group axis="y" values={items} onReorder={checked ? () => {} : setItems} className="space-y-2">
        {items.map((it, i) => (
          <Reorder.Item key={it} value={it}
            className={`card flex cursor-grab items-center gap-3 p-3 ${checked ? (it === q.items[i] ? 'ring-2 ring-emerald-500' : 'ring-2 ring-rose-500') : ''}`}>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-sm font-bold text-slate-ink">{i + 1}</span>
            <span className="flex-1 text-sm">{it}</span>
            <GripVertical size={18} className="text-slate-400" />
          </Reorder.Item>
        ))}
      </Reorder.Group>
      {!checked && <button className="btn-primary mt-3 w-full" onClick={check}>تحقّق من الترتيب</button>}
    </div>
  );
}
