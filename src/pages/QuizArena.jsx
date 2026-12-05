import { useState } from 'react';
import { motion } from 'framer-motion';
import { lessons, quizzes } from '../data/index.js';
import { useProgress } from '../hooks/progress.jsx';
import { SectionTitle } from '../components/ui.jsx';
import Choice from '../components/quiz/Choice.jsx';
import Sort from '../components/quiz/Sort.jsx';
import Match from '../components/quiz/Match.jsx';
import Order from '../components/quiz/Order.jsx';

const KIND = { choice: Choice, spot: Choice, sort: Sort, match: Match, order: Order };
const KIND_LABEL = { choice: 'اختيار', spot: 'اكتشف الفرق', sort: 'تصنيف', match: 'ربط', order: 'ترتيب' };

function Runner({ set, onExit }) {
  const [i, setI] = useState(0);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const { answerQuiz } = useProgress();
  if (i >= set.length) return (
    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card p-8 text-center">
      <div className="text-6xl">{score === set.length ? '🏆' : score ? '🌟' : '📚'}</div>
      <h3 className="mt-3 text-2xl font-bold">{score} / {set.length}</h3>
      <p className="text-slate-500">{score === set.length ? 'ما شاء الله! إتقان تام' : 'أحسنت، وراجع ما فاتك لتبلغ الإتقان'}</p>
      <button className="btn-primary mt-5" onClick={onExit}>العودة إلى الساحة</button>
    </motion.div>
  );
  const q = set[i];
  const Kind = KIND[q.type];
  const done = ok => { setResult(ok); answerQuiz(q.id, ok); if (ok) setScore(s => s + 1); };
  const next = () => { setResult(null); setI(i + 1); };

  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm">
        <button onClick={onExit} className="text-slate-500">✕</button>
        <div className="h-2 flex-1 rounded-full bg-black/10 dark:bg-white/10"><div className="h-2 rounded-full bg-gold transition-all" style={{ width: `${(i / set.length) * 100}%` }} /></div>
        <span>{i + 1}/{set.length}</span>
      </div>
      <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
        <span className="chip mb-2 bg-gold/15 text-gold">{KIND_LABEL[q.type]}</span>
        <h3 className="mb-4 text-lg font-bold">{q.prompt}</h3>
        <Kind q={q} onDone={done} />
        {result !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`mt-4 rounded-xl p-3 ${result ? 'bg-emerald-500/15' : 'bg-rose-500/15'}`}>
            <b>{result ? '✓ أحسنت!' : '✗ ليست الإجابة الأدق'}</b>
            <p className="text-sm leading-7">{q.explain}</p>
            <button className="btn-primary mt-2 w-full" onClick={next}>متابعة</button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

export default function QuizArena({ params }) {
  const [active, setActive] = useState(params[0] || null);
  const { quiz } = useProgress();
  if (active) {
    const set = active === 'all' ? quizzes : quizzes.filter(q => q.lesson === active);
    return <Runner set={set} onExit={() => setActive(null)} />;
  }
  return (
    <div>
      <SectionTitle sub="تدريبات اختيارية لمن أراد أن يختبر فهمه — لا تؤثر في تقدّمك في الدروس">تدرّب واختبر فهمك</SectionTitle>
      <button onClick={() => setActive('all')} className="card mb-4 flex w-full items-center gap-4 bg-gradient-to-l from-gold/20 to-transparent p-5 text-start">
        <span className="text-4xl">⚡</span>
        <span className="flex-1"><b className="text-lg">التحدي الشامل</b><br /><span className="text-sm text-slate-500">{quizzes.length} أسئلة متنوعة</span></span>
        <span className="chip bg-gold text-slate-ink">{Object.values(quiz).filter(Boolean).length}/{quizzes.length}</span>
      </button>
      <div className="space-y-2">
        {lessons.map(l => {
          const qs = quizzes.filter(q => q.lesson === l.id);
          const ok = qs.filter(q => quiz[q.id]).length;
          return (
            <button key={l.id} onClick={() => setActive(l.id)} className="card flex w-full items-center gap-3 p-4 text-start">
              <span className="flex-1"><b>{l.title}</b><br /><span className="text-xs text-slate-500">{qs.map(q => KIND_LABEL[q.type]).join(' · ')}</span></span>
              <span className={`chip ${ok === qs.length ? 'bg-emerald-500/20 text-emerald-600' : 'bg-black/5 dark:bg-white/10'}`}>{ok}/{qs.length}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
