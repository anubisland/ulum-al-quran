// شريط المشغّل المصغّر النحيف فوق القائمة السفلية: خلفية ذهبية دافئة، أزرار RTL، ودرج سرعة قابل للفتح
import { useState } from 'react';
import {
  FastForward,
  Loader2,
  Pause,
  Play,
  Rewind,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { lessons } from '../data/index.js';
import { useAudio } from '../hooks/audio.jsx';

function fmtTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function MiniPlayer() {
  const {
    currentLessonId,
    queue,
    queueIndex,
    isPlaying,
    isLoading,
    positionMs,
    durationMs,
    rate,
    error,
    togglePlayPause,
    next,
    prev,
    seekBy,
    seekTo,
    increaseRate,
    decreaseRate,
    resetRate,
    canIncreaseRate,
    canDecreaseRate,
    stop,
  } = useAudio();

  const [showSpeed, setShowSpeed] = useState(false);

  if (!currentLessonId) return null;
  const lesson = lessons.find((l) => l.id === currentLessonId);
  if (!lesson) return null;

  const ratio = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0;
  const hasPrev = queueIndex > 0 || positionMs > 5000;
  const hasNext = queueIndex >= 0 && queueIndex < queue.length - 1;

  const handleTrackClick = (e) => {
    if (!durationMs) return;
    const rect = e.currentTarget.getBoundingClientRect();
    // في RTL التقدّم يبدأ من اليمين إلى اليسار
    const fromRight = rect.right - e.clientX;
    const pct = Math.max(0, Math.min(1, fromRight / rect.width));
    seekTo(pct * durationMs);
  };

  return (
    <div
      className="border-t-[1.5px] border-gold bg-[#F5ECD7] text-slate-ink shadow-[0_-2px_8px_rgba(0,0,0,0.08)] dark:bg-[#162922] dark:text-[#F5EFE0]"
      role="region"
      aria-label="مشغّل الصوت"
    >
      {/* شريط التقدّم الرفيع القابل للنقر */}
      <div
        onClick={handleTrackClick}
        className="h-1 w-full cursor-pointer overflow-hidden bg-emerald-deep/15 dark:bg-gold/20"
        title="اضغط للانتقال لموضع في الدرس"
      >
        <div
          className="h-full bg-emerald-deep transition-[width] duration-150 dark:bg-gold"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>

      {error && (
        <p className="truncate px-3 pt-1 text-[11px] font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      {showSpeed && (
        <div className="mx-auto flex max-w-3xl items-center justify-center gap-2 border-b border-gold/30 px-3 py-1.5 text-xs">
          <span className="text-slate-600 dark:text-slate-300">السرعة:</span>
          <button
            type="button"
            onClick={decreaseRate}
            disabled={!canDecreaseRate}
            className="rounded-full border border-gold/50 bg-white/70 px-2.5 py-0.5 font-bold text-emerald-deep transition disabled:opacity-35 dark:bg-white/10 dark:text-gold"
            aria-label="تقليل سرعة الصوت"
          >
            − أبطأ
          </button>
          <button
            type="button"
            onClick={resetRate}
            className="rounded-full border border-emerald-deep bg-white px-2.5 py-0.5 font-bold text-emerald-deep dark:border-gold dark:bg-[#0d1d18] dark:text-gold"
            aria-label="سرعة طبيعية"
          >
            {rate}×
          </button>
          <button
            type="button"
            onClick={increaseRate}
            disabled={!canIncreaseRate}
            className="rounded-full border border-gold/50 bg-white/70 px-2.5 py-0.5 font-bold text-emerald-deep transition disabled:opacity-35 dark:bg-white/10 dark:text-gold"
            aria-label="زيادة سرعة الصوت"
          >
            + أسرع
          </button>
        </div>
      )}

      {/* صف واحد فائق النحافة (~44px): العنوان + كل أزرار التحكم بترتيب RTL */}
      <div className="mx-auto flex max-w-3xl items-center gap-1 px-2 py-1.5">
        <a
          href={`#/lesson/${currentLessonId}`}
          className="min-w-0 flex-1 pe-1"
          aria-label={`فتح درس ${lesson.title}`}
        >
          <div className="truncate text-xs font-bold leading-tight">{lesson.title}</div>
          <div className="text-[10px] tabular-nums text-slate-600 dark:text-slate-300">
            {fmtTime(positionMs)} / {fmtTime(durationMs)}
          </div>
        </a>

        {/* اليمين: التالي و +15 ثانية */}
        <button
          type="button"
          onClick={next}
          disabled={!hasNext}
          className="grid h-7 w-7 place-items-center rounded-full hover:bg-black/5 disabled:opacity-30 dark:hover:bg-white/10"
          aria-label="الدرس التالي"
          title="الدرس التالي"
        >
          <SkipForward size={15} />
        </button>

        <button
          type="button"
          onClick={() => seekBy(15000)}
          className="flex h-7 items-center gap-0.5 rounded-full px-1 hover:bg-black/5 dark:hover:bg-white/10"
          aria-label="تقديم 15 ثانية"
          title="تقديم 15 ثانية"
        >
          <FastForward size={13} />
          <span className="text-[10px] font-bold">15</span>
        </button>

        <button
          type="button"
          onClick={togglePlayPause}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-deep text-white shadow-sm transition hover:brightness-110 dark:bg-gold dark:text-slate-ink"
          aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
        >
          {isLoading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : isPlaying ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" />
          )}
        </button>

        {/* اليسار: -15 ثانية والسابق */}
        <button
          type="button"
          onClick={() => seekBy(-15000)}
          className="flex h-7 items-center gap-0.5 rounded-full px-1 hover:bg-black/5 dark:hover:bg-white/10"
          aria-label="ترجيع 15 ثانية"
          title="ترجيع 15 ثانية"
        >
          <span className="text-[10px] font-bold">15</span>
          <Rewind size={13} />
        </button>

        <button
          type="button"
          onClick={prev}
          disabled={!hasPrev}
          className="grid h-7 w-7 place-items-center rounded-full hover:bg-black/5 disabled:opacity-30 dark:hover:bg-white/10"
          aria-label="الدرس السابق"
          title="الدرس السابق"
        >
          <SkipBack size={15} />
        </button>

        <button
          type="button"
          onClick={() => setShowSpeed((v) => !v)}
          className={`rounded-full border px-1.5 py-0.5 text-[11px] font-bold transition ${
            showSpeed
              ? 'border-emerald-deep bg-emerald-deep text-white dark:border-gold dark:bg-gold dark:text-slate-ink'
              : 'border-gold bg-white/80 text-emerald-deep dark:bg-[#0d1d18] dark:text-gold'
          }`}
          aria-label="التحكم في سرعة الصوت"
          title="سرعة التشغيل"
        >
          {rate}×
        </button>

        <button
          type="button"
          onClick={stop}
          className="grid h-7 w-7 place-items-center rounded-full text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
          aria-label="إغلاق المشغّل"
          title="إغلاق المشغّل"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
