import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, BookmarkCheck, Copy, X } from 'lucide-react';
import { useProgress } from '../hooks/progress.jsx';
import { GradeBadge } from './ui.jsx';
import MutashabihDiff from './MutashabihDiff.jsx';
import ClusterCard from './ClusterCard.jsx';

// تبويب المتشابهات يُعدّ ممتلئاً إذا وُجدت مقارنة يدوية أو عنقود مستورد
const has = (layers, id) => Boolean(id === 'mutashabihat' ? layers.mutashabihat || layers.clusters : layers[id]);

const TABS = [
  { id: 'tafsir', label: 'التفسير', emoji: '📖' },
  { id: 'gharib', label: 'الغريب', emoji: '📘' },
  { id: 'sabab', label: 'سبب النزول', emoji: '📜' },
  { id: 'balagha', label: 'اللطيفة', emoji: '✨' },
  { id: 'mutashabihat', label: 'المتشابهات', emoji: '🔀' },
];

const Empty = ({ children }) => <p className="py-6 text-center text-sm text-slate-400">{children}</p>;

function TabBody({ tab, ayah }) {
  const l = ayah.layers;
  if (tab === 'tafsir') return l.tafsir ? (
    <div className="space-y-3">
      {l.tafsir.range && <span className="chip bg-gold/15 text-gold">تفسير الآيات {l.tafsir.range[0]}–{l.tafsir.range[1]} معاً</span>}
      <p className="leading-8">{l.tafsir.text}</p>
      <p className="text-xs text-slate-500">التفسير الميسّر — مجمع الملك فهد لطباعة المصحف الشريف</p>
    </div>
  ) : <Empty>التفسير غير متاح لهذه الآية.</Empty>;
  if (tab === 'gharib') return l.gharib ? (
    <dl className="space-y-2">{l.gharib.map(g => (
      <div key={g.word} className="flex gap-3 rounded-xl bg-black/[.03] p-3 dark:bg-white/5">
        <dt className="ayah shrink-0 text-xl text-emerald-deep dark:text-gold">{g.word}</dt>
        <dd className="self-center text-sm leading-7">{g.meaning}</dd>
      </div>))}</dl>
  ) : <Empty>لا غريب في هذه الآية؛ ألفاظها واضحة المعنى.</Empty>;
  if (tab === 'sabab') return l.sabab ? (
    <div className="space-y-3">
      <p className="leading-8">{l.sabab.text}</p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500"><GradeBadge grade={l.sabab.grade} /> {l.sabab.source}</div>
    </div>
  ) : <Empty>لم يثبت لهذه الآية سبب نزول خاص بإسناد صحيح.</Empty>;
  if (tab === 'balagha') return l.balagha ? <p className="leading-8">✨ {l.balagha}</p> : <Empty>لا توجد لطيفة مسجّلة لهذه الآية بعد.</Empty>;
  if (!has(l, 'mutashabihat')) return <Empty>لا متشابهات مسجّلة لهذه الآية.</Empty>;
  return (
    <div className="space-y-4">
      {(l.mutashabihat || []).map(m => <MutashabihDiff key={m.ref} fromKey={ayah.key} toKey={m.ref} note={m.note} />)}
      {(l.clusters || []).map(c => <ClusterCard key={c.id} cluster={c} currentKey={ayah.key} />)}
    </div>
  );
}

export default function AyahSheet({ ayah, surahName, onClose }) {
  const [tab, setTab] = useState(() => TABS.find(t => has(ayah.layers, t.id))?.id || 'gharib');
  const { bookmarks, toggleBookmark } = useProgress();
  const saved = bookmarks.includes(ayah.key);

  return (
    <>
      <motion.div className="fixed inset-0 z-40 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} />
      <motion.section role="dialog" aria-label={`طبقات الآية ${ayah.n}`}
        className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[85vh] max-w-3xl overflow-y-auto rounded-t-3xl bg-parchment p-5 pb-10 shadow-2xl dark:bg-[#0d1a15]"
        initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}>
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-600" />
        <div className="mb-2 flex items-center gap-2">
          <h3 className="font-bold">{surahName} · الآية {ayah.n}</h3>
          <button className="btn-ghost ms-auto !p-2" aria-label="حفظ" onClick={() => toggleBookmark(ayah.key)}>{saved ? <BookmarkCheck size={18} className="text-gold" /> : <Bookmark size={18} />}</button>
          <button className="btn-ghost !p-2" aria-label="نسخ" onClick={() => navigator.clipboard?.writeText(`${ayah.text} [${surahName}: ${ayah.n}]`)}><Copy size={18} /></button>
          <button className="btn-ghost !p-2" aria-label="إغلاق" onClick={onClose}><X size={18} /></button>
        </div>
        <p className="ayah mb-4 text-center text-2xl text-emerald-deep dark:text-[#fffdf5]">{ayah.text}</p>
        <div className="mb-4 grid grid-cols-5 gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/5">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`rounded-xl py-2 text-xs font-semibold transition ${tab === t.id ? 'bg-emerald-deep text-white dark:bg-gold dark:text-slate-ink' : ''} ${has(ayah.layers, t.id) ? '' : 'opacity-50'}`}>
              {t.emoji}<br />{t.label}
            </button>
          ))}
        </div>
        <motion.div key={tab} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}><TabBody tab={tab} ayah={ayah} /></motion.div>
      </motion.section>
    </>
  );
}
