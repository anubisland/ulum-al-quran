import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProgressProvider } from './hooks/progress.jsx';
import { useStoredState } from './hooks/useStoredState.js';
import { useRoute } from './hooks/useRoute.js';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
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

export default function App() {
  const [dark, setDark] = useStoredState('ulum.dark', true);
  const [page, ...params] = useRoute();
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => {
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 1500));
    idle(prefetchPages);
  }, []);
  const Page = PAGES[page] || Home;

  return (
    <ProgressProvider>
      <Header dark={dark} onToggleDark={() => setDark(d => !d)} />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-4">
        <AnimatePresence mode="wait">
          <motion.div key={page + params.join('/')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Suspense fallback={<p className="py-10 text-center text-slate-400">جارٍ التحميل…</p>}>
              <Page params={params} />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav current={page} />
    </ProgressProvider>
  );
}
