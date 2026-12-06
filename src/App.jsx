import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProgressProvider } from './hooks/progress.jsx';
import { AudioProvider, useAudio } from './hooks/audio.jsx';
import { useStoredState } from './hooks/useStoredState.js';
import { useRoute } from './hooks/useRoute.js';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import MiniPlayer from './components/MiniPlayer.jsx';
import Home from './pages/Home.jsx';
// الصفحات غير الرئيسية تُحمَّل عند فتحها، وتُجلب في الخلفية بعد التحميل
// حتى تُخزَّن للعمل دون اتصال
const LOADERS = {
  mushaf: () => import('./pages/Mushaf.jsx'),
  timeline: () => import('./pages/Timeline.jsx'),
  tree: () => import('./pages/Tree.jsx'),
  lesson: () => import('./pages/Lesson.jsx'),
  quiz: () => import('./pages/QuizArena.jsx'),
  search: () => import('./pages/Search.jsx'),
};
const LAZY = Object.fromEntries(Object.entries(LOADERS).map(([k, load]) => [k, lazy(load)]));
const prefetchPages = () => Object.values(LOADERS).forEach(load => load().catch(() => {}));

const PAGES = { '': Home, ...LAZY };

function AppShell({ dark, onToggleDark, page, params }) {
  const { currentLessonId } = useAudio();
  const Page = PAGES[page] || Home;

  return (
    <>
      <Header dark={dark} onToggleDark={onToggleDark} />
      <main className={`mx-auto max-w-3xl px-4 pt-4 ${currentLessonId ? 'pb-40' : 'pb-28'}`}>
        <AnimatePresence mode="wait">
          <motion.div key={page + params.join('/')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Suspense fallback={<p className="py-10 text-center text-slate-400">جارٍ التحميل…</p>}>
              <Page params={params} />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-30">
        <MiniPlayer />
        <div className={currentLessonId ? '' : 'overflow-hidden rounded-t-[1.5rem]'}>
          <BottomNav current={page} />
        </div>
      </div>
    </>
  );
}

export default function App() {
  const [dark, setDark] = useStoredState('ulum.dark', true);
  const [page, ...params] = useRoute();
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => {
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 1500));
    idle(prefetchPages);
  }, []);

  return (
    <ProgressProvider>
      <AudioProvider>
        <AppShell dark={dark} onToggleDark={() => setDark(d => !d)} page={page} params={params} />
      </AudioProvider>
    </ProgressProvider>
  );
}
