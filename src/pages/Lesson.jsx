import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Download, Headphones, Link2, Loader2, Pause } from 'lucide-react';
import { lessons, quizzes, verse } from '../data/index.js';
import audioTimings from '../data/audio-timings.json';
import { useProgress } from '../hooks/progress.jsx';
import { useAudio } from '../hooks/audio.jsx';
import { useStoredState } from '../hooks/useStoredState.js';

const CARD_ICON = { definition: '📖', compare: '⚖️', example: '🔍', tip: '💡', rule: '📏', timeline: '🕰️' };

function CardBody({ card }) {
  if (card.type === 'compare') return (
    <div className="grid grid-cols-2 gap-3">
      {[card.right, card.left].map((side, i) => (
        <div key={side.label} className={`rounded-xl p-3 ${i ? 'bg-emerald-600/10' : 'bg-amber-500/10'}`}>
          <h4 className="mb-2 font-bold">{side.label}</h4>
          <ul className="space-y-1 text-sm">{side.points.map(pt => <li key={pt}>• {pt}</li>)}</ul>
        </div>
      ))}
    </div>
  );
  if (card.type === 'timeline') return (
    <ol className="space-y-3 border-s-2 border-gold/50 ps-4">
      {card.steps.map((s, i) => (
        <li key={s.label} className="relative">
          <span className="absolute -start-[27px] grid h-5 w-5 place-items-center rounded-full bg-gold text-[10px] font-bold text-slate-ink">{i + 1}</span>
          <b>{s.label}</b><p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{s.body}</p>
        </li>
      ))}
    </ol>
  );
  return <p className="text-lg leading-9">{card.body}</p>;
}

// الآية المستشهد بها تُعرض من النص الموثّق، لا من نص الدرس
function CitedAyah({ ayahKey }) {
  const v = verse(ayahKey);
  if (!v.text) return null;
  return (
    <figure className="mt-4 rounded-xl bg-gold/10 p-4">
      <p className="ayah text-center text-xl text-emerald-deep dark:text-[#fffdf5]">﴿{v.text}﴾</p>
      <figcaption className="mt-1 text-center text-xs text-slate-500">{v.surahName} : {v.ayah}</figcaption>
    </figure>
  );
}

// نهاية الدرس: الانتقال إلى الدرس التالي هو المسار الأساسي، والاختبار اختياري لمن أراد
function LessonComplete({ lesson, hasQuiz }) {
  const next = lessons[lessons.indexOf(lesson) + 1];
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="card p-6 text-center">
      <div className="text-5xl">🌿</div>
      <h3 className="mt-2 text-xl font-bold">بارك الله فيك، أتممت درس «{lesson.title}»</h3>
      <div className="mt-5 flex flex-col gap-2">
        {next
          ? <a href={`#/lesson/${next.id}`} className="btn-primary">الدرس التالي: {next.title}<ChevronLeft size={18} /></a>
          : <a href="#/tree" className="btn-primary">أتممت جميع الدروس — العودة إلى الشجرة</a>}
        {hasQuiz && <a href={`#/quiz/${lesson.id}`} className="btn-ghost">✍️ اختبر فهمك <span className="text-xs text-slate-500">(اختياري)</span></a>}
        <a href="#/tree" className="text-sm text-slate-500 underline-offset-4 hover:underline">العودة إلى شجرة العلوم</a>
      </div>
    </motion.div>
  );
}

export default function Lesson({ params }) {
  const lesson = lessons.find(l => l.id === params[0]) || lessons[0];
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [syncCards, setSyncCards] = useStoredState('ulum.audioSync', true);
  const { completeLesson } = useProgress();
  const {
    currentLessonId,
    isPlaying,
    isLoading,
    positionMs,
    playPillar,
    togglePlayPause,
    seekTo,
    offlineSupported,
    downloadedIds,
    downloading,
    downloadBatch,
  } = useAudio();
  const card = lesson.cards[i] || lesson.cards[0];
  const last = i === lesson.cards.length - 1;
  const hasQuiz = quizzes.some(q => q.lesson === lesson.id);

  const isThisLesson = currentLessonId === lesson.id;
  const isThisPlaying = isThisLesson && isPlaying;
  const isThisLoading = isThisLesson && isLoading;
  const isDownloaded = downloadedIds.has(lesson.id);
  const cardStarts = audioTimings[lesson.id];

  // إعادة ضبط البطاقة عند الانتقال لدرس آخر
  useEffect(() => {
    setI(0);
    setDone(false);
  }, [lesson.id]);

  // تزامن الصوت → البطاقة: تقليب البطاقات تلقائياً مع تقدّم الصوت
  useEffect(() => {
    if (!syncCards || !isThisLesson || done || !cardStarts?.length) return;
    let target = 0;
    for (let k = 0; k < cardStarts.length; k++) {
      if (positionMs + 150 >= cardStarts[k]) target = k;
    }
    if (target !== i && target < lesson.cards.length) {
      setI(target);
    }
  }, [syncCards, isThisLesson, done, positionMs, cardStarts, i, lesson.cards.length]);

  // الانتقال التلقائي للدرس التالي إذا انتهى هذا الدرس وأنت لا تزال داخل صفحة الدرس
  const prevAudioIdRef = useRef(currentLessonId);
  useEffect(() => {
    const prev = prevAudioIdRef.current;
    prevAudioIdRef.current = currentLessonId;
    if (syncCards && prev === lesson.id && currentLessonId && currentLessonId !== lesson.id) {
      window.location.hash = `#/lesson/${currentLessonId}`;
    }
  }, [syncCards, currentLessonId, lesson.id]);

  // تزامن البطاقة → الصوت: عند تقليب البطاقة يدوياً ينتقل الصوت لبدايتها
  const goToCard = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= lesson.cards.length) return;
    setI(nextIdx);
    if (syncCards && isThisLesson && cardStarts && typeof cardStarts[nextIdx] === 'number') {
      seekTo(cardStarts[nextIdx]);
    }
  };

  const handleListen = () => {
    if (isThisLesson) {
      togglePlayPause();
    } else {
      playPillar(lesson.pillar, lesson.id);
    }
  };

  const finish = () => { completeLesson(lesson.id); setDone(true); window.scrollTo(0, 0); };

  return (
    <div>
      <a href="#/tree" className="text-sm text-slate-500">← شجرة العلوم</a>
      <h2 className="mt-1 text-2xl font-bold text-emerald-deep dark:text-gold">{lesson.title}</h2>
      <p className="text-sm text-slate-500">🎯 {lesson.goal}</p>

      {/* شريط الاستماع والتزامن والتنزيل للدرس */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleListen}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-deep px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 dark:bg-gold dark:text-slate-ink"
        >
          {isThisLoading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : isThisPlaying ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Headphones size={15} />
          )}
          <span>{isThisPlaying ? 'إيقاف مؤقت' : isThisLesson ? 'استكمال الاستماع' : 'استمع للدرس'}</span>
        </button>

        <button
          type="button"
          onClick={() => setSyncCards(v => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
            syncCards
              ? 'border-emerald-deep/40 bg-emerald-deep/10 text-emerald-deep dark:border-gold/50 dark:bg-gold/15 dark:text-gold'
              : 'border-slate-300/60 bg-transparent text-slate-500 dark:border-white/15 dark:text-slate-400'
          }`}
          title="تزامن تلقائي بين البطاقات والصوت"
        >
          <Link2 size={14} />
          <span>{syncCards ? 'تزامن البطاقات: مفعّل' : 'تزامن البطاقات: متوقف'}</span>
        </button>

        {offlineSupported && (
          <button
            type="button"
            disabled={isDownloaded || !!downloading}
            onClick={() => downloadBatch([lesson.id], lesson.title)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 text-xs font-bold text-emerald-deep transition hover:bg-gold/20 disabled:opacity-70 dark:text-gold"
          >
            {isDownloaded ? <Check size={14} /> : <Download size={14} />}
            <span>{isDownloaded ? 'محفوظ بدون إنترنت' : downloading ? 'جارٍ التنزيل…' : 'نزّل للاستماع بلا إنترنت'}</span>
          </button>
        )}
      </div>
      {done ? <div className="mt-4"><LessonComplete lesson={lesson} hasQuiz={hasQuiz} /></div> : <>
      <div className="my-4 flex gap-1">
        {lesson.cards.map((c, k) => (
          <button
            key={k}
            type="button"
            onClick={() => goToCard(k)}
            title={c.title}
            aria-label={`البطاقة ${k + 1}: ${c.title}`}
            className={`h-2 flex-1 rounded-full transition ${k <= i ? 'bg-gold' : 'bg-black/10 hover:bg-gold/40 dark:bg-white/10'}`}
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}
          drag="x" dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => { if (info.offset.x < -60 && i > 0) goToCard(i - 1); if (info.offset.x > 60 && !last) goToCard(i + 1); }}
          className="card min-h-64 p-6">
          <div className="mb-3 text-3xl">{CARD_ICON[card.type]}</div>
          <h3 className="mb-3 text-xl font-bold">{card.title}</h3>
          <CardBody card={card} />
          {card.ayah && <CitedAyah ayahKey={card.ayah} />}
        </motion.div>
      </AnimatePresence>
      <div className="mt-4 flex gap-2">
        <button className="btn-ghost" disabled={i === 0} onClick={() => goToCard(i - 1)}><ChevronRight size={18} />السابق</button>
        {last
          ? <button className="btn-primary flex-1" onClick={finish}>✓ أتممت الدرس</button>
          : <button className="btn-primary flex-1" onClick={() => goToCard(i + 1)}>التالي<ChevronLeft size={18} /></button>}
      </div>
      <p className="mt-2 text-center text-xs text-slate-400">اسحب البطاقة يميناً أو يساراً للتنقل</p>
      </>}
    </div>
  );
}
