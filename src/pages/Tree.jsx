import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Headphones,
  Landmark,
  Lightbulb,
  Pause,
  PenLine,
  Play,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { lessons, pillars } from '../data/index.js';
import { useProgress } from '../hooks/progress.jsx';
import { useAudio } from '../hooks/audio.jsx';
import { formatBytes } from '../services/audioStorage.js';
import { SectionTitle } from '../components/ui.jsx';

const ICONS = { Landmark, PenLine, Lightbulb, Sparkles };
// الموضوعات التي لها درس جاهز؛ وبقية الموضوعات تظهر «قريباً»
const TOPIC_LESSON = {
  'المكي والمدني': 'makki-madani', 'أسباب النزول': 'asbab', 'أول ما نزل وآخر ما نزل': 'awwal-akhir', 'جمع القرآن وتدوينه': 'jam',
  'القراءات المتواترة والشاذة': 'qiraat', 'علم التجويد': 'tajwid', 'الرسم العثماني': 'rasm', 'الوقف والابتداء': 'waqf',
  'المحكم والمتشابه': 'muhkam', 'الناسخ والمنسوخ': 'naskh', 'العام والخاص': 'aam-khass', 'غريب القرآن': 'gharib',
  'إعجاز القرآن': 'ijaz-bayani', 'أمثال القرآن': 'amthal', 'أقسام القرآن': 'aqsam', 'قصص القرآن': 'qasas',
};

function Pillar({ p, index, open, onToggle, done, audio }) {
  const Icon = ICONS[p.icon];
  const own = lessons.filter(l => l.pillar === p.id);
  const ownIds = own.map(l => l.id);
  const allOwnDownloaded = ownIds.length > 0 && ownIds.every(id => audio.downloadedIds.has(id));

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
            {/* شريط الاستماع والتنزيل للركن */}
            <div className="mb-3 flex flex-wrap items-center gap-2 px-4">
              <button
                type="button"
                onClick={() => audio.playPillar(p.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-deep px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110 dark:bg-gold dark:text-slate-ink"
              >
                <Headphones size={14} />
                <span>استمع للركن ({own.length} دروس)</span>
              </button>
              {audio.offlineSupported && (
                <button
                  type="button"
                  disabled={allOwnDownloaded || !!audio.downloading}
                  onClick={() => audio.downloadBatch(ownIds, p.title)}
                  className="inline-flex items-center gap-1 rounded-xl border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-bold text-emerald-deep transition hover:bg-gold/20 disabled:opacity-70 dark:text-gold"
                >
                  {allOwnDownloaded ? <Check size={14} /> : <Download size={14} />}
                  <span>{allOwnDownloaded ? 'الركن محفوظ بلا إنترنت' : 'تنزيل الركن'}</span>
                </button>
              )}
            </div>

            <ul className="relative ms-9 space-y-2 border-s-2 border-dashed border-gold/40 pb-4 ps-5 pe-4">
              {p.topics.map(t => {
                const lesson = own.find(l => l.id === TOPIC_LESSON[t]);
                const isActive = lesson && audio.currentLessonId === lesson.id;
                const isLessonPlaying = isActive && audio.isPlaying;
                const isDownloaded = lesson && audio.downloadedIds.has(lesson.id);
                return (
                  <li key={t} className="relative">
                    <i className="absolute -start-[27px] top-3 h-3 w-3 rounded-full border-2 border-gold bg-parchment dark:bg-[#06100d]" />
                    {lesson ? (
                      <div className="flex items-center gap-2">
                        <a href={`#/lesson/${lesson.id}`} className="flex flex-1 items-center justify-between rounded-xl bg-gold/10 px-3 py-2 hover:bg-gold/20">
                          <span>
                            <b>{t}</b>{' '}
                            <span className="text-xs text-slate-500">
                              · {lesson.minutes} دقائق{isDownloaded ? ' · محفوظ' : ''}
                            </span>
                          </span>
                          {done.includes(lesson.id) ? <CheckCircle2 className="text-emerald-500" size={20} /> : <span className="chip bg-emerald-deep text-white">ابدأ</span>}
                        </a>
                        <button
                          type="button"
                          onClick={() => (isActive ? audio.togglePlayPause() : audio.playPillar(p.id, lesson.id))}
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${
                            isActive
                              ? 'bg-emerald-deep text-white dark:bg-gold dark:text-slate-ink'
                              : 'bg-gold/15 text-emerald-deep hover:bg-gold/25 dark:text-gold'
                          }`}
                          aria-label={isLessonPlaying ? `إيقاف درس ${t}` : `الاستماع لدرس ${t}`}
                          title={isLessonPlaying ? 'إيقاف مؤقت' : 'استمع للدرس'}
                        >
                          {isLessonPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
                        </button>
                      </div>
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
  const audio = useAudio();
  const allIds = lessons.map(l => l.id);
  const downloadedCount = allIds.filter(id => audio.downloadedIds.has(id)).length;
  const allDownloaded = downloadedCount === allIds.length;

  return (
    <div>
      <SectionTitle sub="على تقسيم «مباحث في علوم القرآن» للشيخ منّاع القطان">شجرة علوم القرآن</SectionTitle>

      {/* بطاقة الاستماع والتنزيل الشامل للمنهج */}
      <div className="card mb-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-emerald-deep dark:text-gold">الاستماع الصوتي للدروس</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              بصوت شاكر مع تلاوة الشيخ الحصري للآيات · {downloadedCount} من {allIds.length} محفوظة بلا إنترنت
              {audio.downloadedBytes > 0 ? ` (${formatBytes(audio.downloadedBytes)})` : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => audio.playAll()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-deep px-3 py-2 text-xs font-bold text-white transition hover:brightness-110 dark:bg-gold dark:text-slate-ink"
            >
              <Headphones size={14} />
              <span>استمع للمنهج</span>
            </button>
            {audio.offlineSupported && !allDownloaded && !audio.downloading && (
              <button
                type="button"
                onClick={() => audio.downloadBatch(allIds, 'جميع الدروس')}
                className="inline-flex items-center gap-1 rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 text-xs font-bold text-emerald-deep transition hover:bg-gold/20 dark:text-gold"
              >
                <Download size={14} />
                <span>تنزيل الكل</span>
              </button>
            )}
            {audio.offlineSupported && downloadedCount > 0 && !audio.downloading && (
              <button
                type="button"
                onClick={audio.clearDownloads}
                className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-2.5 py-2 text-xs font-bold text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                title="حذف الصوتيات المحفوظة"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        {audio.downloading && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-gold/10 px-3 py-2 text-xs">
            <span className="flex-1 font-medium">
              جارٍ تنزيل {audio.downloading.label}: {audio.downloading.done} / {audio.downloading.total}
            </span>
            <button
              type="button"
              onClick={audio.cancelDownload}
              className="inline-flex items-center gap-1 rounded-lg bg-black/10 px-2 py-1 font-bold dark:bg-white/10"
            >
              <X size={12} /> إلغاء
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {pillars.map((p, i) => (
          <Pillar
            key={p.id}
            p={p}
            index={i}
            open={open === p.id}
            onToggle={() => setOpen(open === p.id ? null : p.id)}
            done={done}
            audio={audio}
          />
        ))}
      </div>
    </div>
  );
}
