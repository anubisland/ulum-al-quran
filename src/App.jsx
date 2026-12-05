import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProgressProvider } from './hooks/progress.jsx';
import { useStoredState } from './hooks/useStoredState.js';
import { useRoute } from './hooks/useRoute.js';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import Home from './pages/Home.jsx';
import Mushaf from './pages/Mushaf.jsx';
import Timeline from './pages/Timeline.jsx';
import Tree from './pages/Tree.jsx';
import Lesson from './pages/Lesson.jsx';
import QuizArena from './pages/QuizArena.jsx';
import Search from './pages/Search.jsx';

const PAGES = { '': Home, mushaf: Mushaf, timeline: Timeline, tree: Tree, lesson: Lesson, quiz: QuizArena, search: Search };

export default function App() {
  const [dark, setDark] = useStoredState('ulum.dark', true);
  const [page, ...params] = useRoute();
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  const Page = PAGES[page] || Home;

  return (
    <ProgressProvider>
      <Header dark={dark} onToggleDark={() => setDark(d => !d)} />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-4">
        <AnimatePresence mode="wait">
          <motion.div key={page + params.join('/')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Page params={params} />
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav current={page} />
    </ProgressProvider>
  );
}
