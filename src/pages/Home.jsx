import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { ayahsOf, lessons, quizzes, surahs, pillars } from '../data/index.js';
import { useProgress } from '../hooks/progress.jsx';
import { badgesFor } from '../lib/badges.js';
import { ProgressRing, SectionTitle } from '../components/ui.jsx';

// آية اليوم: تتغير يومياً وتختار آية لها طبقة علمية غنية
function ayahOfTheDay() {
  const pool = surahs.flatMap(s => ayahsOf(s).filter(a => a.layers.sabab || a.layers.balagha).map(a => ({ s, a })));
  return pool[Math.floor(Date.now() / 864e5) % pool.length];
}

const MODULES = [
  { href: '#/mushaf', emoji: '📖', title: 'المصحف التفاعلي', desc: 'اضغط الآية لتكشف طبقاتها' },
  { href: '#/timeline', emoji: '🗺️', title: 'خريطة الوحي', desc: 'رحلة النزول زماناً ومكاناً' },
  { href: '#/tree', emoji: '🌳', title: 'شجرة العلوم', desc: 'دروس قصيرة في 5 دقائق' },
  { href: '#/quiz', emoji: '🏆', title: 'ساحة الاختبار', desc: 'تحديات تفاعلية وأوسمة' },
];

export default function Home() {
  const progress = useProgress();
  const total = lessons.length + quizzes.length;
  const done = progress.lessons.length + Object.values(progress.quiz).filter(Boolean).length;
  const next = lessons.find(l => !progress.lessons.includes(l.id));
  const { s, a } = ayahOfTheDay();
  const badges = badgesFor(progress);

  return (
    <div>
      <section className="card relative overflow-hidden bg-gradient-to-bl from-emerald-deep to-[#0a2e24] p-5 text-white">
        <div className="absolute -start-10 -top-10 h-40 w-40 rounded-full bg-gold/20 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <div className="relative">
            <ProgressRing value={done / total} size={76} />
            <span className="absolute inset-0 grid place-items-center text-sm font-bold">{Math.round((done / total) * 100)}٪</span>
          </div>
          <div className="flex-1">
            <p className="text-sm text-white/70">السلام عليكم ورحمة الله</p>
            <h2 className="text-xl font-bold">رحلتك في علوم القرآن</h2>
            <p className="text-sm text-white/70">{progress.lessons.length} من {lessons.length} دروس · {Object.values(progress.quiz).filter(Boolean).length} إجابة صحيحة</p>
          </div>
        </div>
        {next && (
          <a href={`#/lesson/${next.id}`} className="relative mt-4 flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 hover:bg-white/15">
            <span><span className="text-xs text-gold">تابع التعلّم ←</span><br /><b>{next.title}</b> · {next.minutes} دقائق</span>
            <ChevronLeft />
          </a>
        )}
      </section>

      <SectionTitle sub={`سورة ${s.name} · الآية ${a.n}`}>آية اليوم</SectionTitle>
      <a href={`#/mushaf/${s.number}/${a.n}`} className="card block p-5 transition hover:ring-gold/40">
        <p className="ayah text-center text-2xl text-emerald-deep dark:text-[#fffdf5]">{a.text}</p>
        <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">💡 {a.layers.balagha || a.layers.sabab?.text}</p>
      </a>

      <SectionTitle>الوحدات</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        {MODULES.map((m, i) => (
          <motion.a key={m.href} href={m.href} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-4 hover:ring-gold/40">
            <div className="text-3xl">{m.emoji}</div>
            <h3 className="mt-2 font-bold">{m.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{m.desc}</p>
          </motion.a>
        ))}
      </div>

      <SectionTitle sub="تُفتح بالتقدّم في التعلّم">أوسمة الإتقان</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        {badges.map(b => (
          <div key={b.id} className={`card p-3 text-center ${b.earned ? '' : 'opacity-40 grayscale'}`}>
            <div className="text-3xl">{b.icon}</div>
            <div className="text-sm font-bold">{b.title}</div>
            <div className="text-[11px] text-slate-500">{b.hint}</div>
          </div>
        ))}
      </div>

      <SectionTitle>أركان العلم الأربعة</SectionTitle>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {pillars.map(p => <a key={p.id} href="#/tree" className="chip shrink-0 bg-gold/15 py-2 text-sm text-gold">{p.title}</a>)}
      </div>
    </div>
  );
}
