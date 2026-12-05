import { useState } from 'react';
import { motion } from 'framer-motion';
import { getSurah, timeline } from '../data/index.js';
import { SectionTitle, TypeBadge } from '../components/ui.jsx';

const { places, surahs } = timeline;
const placeOf = id => places.find(p => p.id === id);
const HIJRA_ORDER = 86; // آخر السور المكية في ترتيب النزول المعتمد

// خريطة مبسطة للحجاز: الدبابيس تضيء عند الوصول إلى سورة نزلت في موضعها
function MiniMap({ active, onPick }) {
  return (
    <svg viewBox="0 0 100 100" className="h-64 w-full rounded-2xl bg-gradient-to-b from-amber-100/60 to-amber-50/30 dark:from-emerald-950 dark:to-[#08130f]">
      <path d="M48 22 Q40 40 30 42 Q45 60 62 78" fill="none" strokeDasharray="2 2" className="stroke-gold/60" strokeWidth="0.8" />
      {places.map(p => {
        const on = active?.place === p.id;
        return (
          <g key={p.id} onClick={() => onPick(p.id)} className="cursor-pointer">
            {on && <circle cx={p.x} cy={p.y} r="7" className="animate-ping fill-gold/40" />}
            <circle cx={p.x} cy={p.y} r={on ? 3.5 : 2.5} className={on ? 'fill-gold' : 'fill-emerald-deep dark:fill-emerald-400'} />
            <text x={p.x} y={p.y - 5} textAnchor="middle" fontSize="5" className="fill-slate-700 font-bold dark:fill-slate-200">{p.name}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Timeline() {
  const [order, setOrder] = useState(1);
  const revealed = surahs.filter(s => s.order <= order);
  const current = revealed[revealed.length - 1];
  const makki = revealed.filter(s => s.type === 'مكية').length;
  const pickPlace = id => { const s = surahs.find(x => x.place === id); if (s) setOrder(s.order); };

  return (
    <div>
      <SectionTitle sub="حرّك المؤشر لتتبّع نزول السور بحسب ترتيب النزول">الخريطة الزمنية والمكانية للوحي</SectionTitle>
      <MiniMap active={current} onPick={pickPlace} />

      <div className="card mt-4 p-4">
        <div className="mb-2 flex justify-between text-xs text-slate-500">
          <span>بدء الوحي ١٣ ق.هـ</span><span className={order > HIJRA_ORDER ? 'font-bold text-gold' : ''}>الهجرة</span><span>١١ هـ</span>
        </div>
        <input type="range" min="1" max="114" value={order} onChange={e => setOrder(Number(e.target.value))}
          className="w-full accent-[#C59B27]" aria-label="ترتيب النزول" />
        <div className="relative mt-2 h-6">
          <div className="absolute inset-y-2 start-0 rounded-full bg-amber-500/30" style={{ width: `${(HIJRA_ORDER / 114) * 100}%` }} />
          <div className="absolute inset-y-2 end-0 rounded-full bg-emerald-600/30" style={{ width: `${(1 - HIJRA_ORDER / 114) * 100}%` }} />
          {surahs.map(s => (
            <button key={s.number} onClick={() => setOrder(s.order)} title={s.name} aria-label={s.name}
              className={`absolute top-0.5 h-5 w-5 translate-x-1/2 rounded-full border-2 border-white transition dark:border-[#06100d] ${s.order <= order ? (s.type === 'مكية' ? 'bg-amber-500' : 'bg-emerald-600') : 'bg-slate-300 dark:bg-slate-700'}`}
              style={{ insetInlineStart: `${(s.order / 114) * 100}%` }} />
          ))}
        </div>
        <div className="mt-3 flex gap-2 text-sm">
          <span className="chip bg-amber-500/15 text-amber-700 dark:text-amber-300">مكية: {makki}</span>
          <span className="chip bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">مدنية: {revealed.length - makki}</span>
          <span className="chip ms-auto bg-black/5 dark:bg-white/10">الترتيب: {order}</span>
        </div>
      </div>

      {current && (
        <motion.div key={current.number} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="card mt-4 p-5">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold">سورة {current.name}</h3>
            <TypeBadge type={current.type} />
            <span className="chip bg-black/5 dark:bg-white/10">النزول #{current.order}</span>
          </div>
          <p className="mt-2 leading-7">🕰️ {current.event}</p>
          <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">📍 {placeOf(current.place).name}: {placeOf(current.place).note}</p>
          {getSurah(current.number) && <a href={`#/mushaf/${current.number}`} className="btn-primary mt-3">افتح السورة في المصحف التفاعلي</a>}
        </motion.div>
      )}
      <p className="mt-4 text-xs text-slate-500">ترتيب النزول وفق الجدول المعتمد في مصحف المدينة وموقع تنزيل، وهو اجتهادي تقريبي عند العلماء.</p>
    </div>
  );
}
