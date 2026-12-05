import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronDown, Landmark, Lightbulb, PenLine, Sparkles } from 'lucide-react';
import { lessons, pillars } from '../data/index.js';
import { useProgress } from '../hooks/progress.jsx';
import { SectionTitle } from '../components/ui.jsx';

const ICONS = { Landmark, PenLine, Lightbulb, Sparkles };
// الموضوعات التي لها درس جاهز؛ وبقية الموضوعات تظهر «قريباً»
const TOPIC_LESSON = {
  'المكي والمدني': 'makki-madani', 'أسباب النزول': 'asbab', 'أول ما نزل وآخر ما نزل': 'awwal-akhir', 'جمع القرآن وتدوينه': 'jam',
  'القراءات المتواترة والشاذة': 'qiraat', 'علم التجويد': 'tajwid', 'الرسم العثماني': 'rasm', 'الوقف والابتداء': 'waqf',
  'المحكم والمتشابه': 'muhkam', 'الناسخ والمنسوخ': 'naskh', 'العام والخاص': 'aam-khass', 'غريب القرآن': 'gharib',
  'إعجاز القرآن': 'ijaz-bayani', 'أمثال القرآن': 'amthal', 'أقسام القرآن': 'aqsam', 'قصص القرآن': 'qasas',
};

function Pillar({ p, index, open, onToggle, done }) {
  const Icon = ICONS[p.icon];
  const own = lessons.filter(l => l.pillar === p.id);
  return (
    <div className="card overflow-hidden">
      <button onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-start">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-deep text-gold"><Icon size={22} /></span>
        <span className="flex-1">
          <span className="text-xs text-gold">الركن {index + 1}</span>
          <span className="block font-bold">{p.title}</span>
          <span className="block text-xs text-slate-500">{p.desc}</span>
        </span>
        <ChevronDown className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <ul className="relative ms-9 space-y-2 border-s-2 border-dashed border-gold/40 pb-4 ps-5">
              {p.topics.map(t => {
                const lesson = own.find(l => l.id === TOPIC_LESSON[t]);
                return (
                  <li key={t} className="relative">
                    <i className="absolute -start-[27px] top-3 h-3 w-3 rounded-full border-2 border-gold bg-parchment dark:bg-[#06100d]" />
                    {lesson ? (
                      <a href={`#/lesson/${lesson.id}`} className="flex items-center justify-between rounded-xl bg-gold/10 px-3 py-2 hover:bg-gold/20">
                        <span><b>{t}</b> <span className="text-xs text-slate-500">· {lesson.minutes} دقائق</span></span>
                        {done.includes(lesson.id) ? <CheckCircle2 className="text-emerald-500" size={20} /> : <span className="chip bg-emerald-deep text-white">ابدأ</span>}
                      </a>
                    ) : (
                      <span className="flex justify-between px-3 py-2 text-slate-400"><span>{t}</span><span className="text-xs">قريباً</span></span>
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Tree() {
  const [open, setOpen] = useState('nuzul');
  const { lessons: done } = useProgress();
  return (
    <div>
      <SectionTitle sub="على تقسيم «مباحث في علوم القرآن» للشيخ منّاع القطان">شجرة علوم القرآن</SectionTitle>
      <div className="space-y-3">
        {pillars.map((p, i) => <Pillar key={p.id} p={p} index={i} open={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)} done={done} />)}
      </div>
    </div>
  );
}
