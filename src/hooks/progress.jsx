import { createContext, useContext } from 'react';
import { useStoredState } from './useStoredState.js';

const ProgressContext = createContext(null);
const today = () => new Date().toISOString().slice(0, 10);

function nextStreak(streak) {
  const d = today();
  if (streak.last === d) return streak;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  return { last: d, count: streak.last === y ? streak.count + 1 : 1 };
}

export function ProgressProvider({ children }) {
  const [lessons, setLessons] = useStoredState('ulum.lessons', []);
  const [quiz, setQuiz] = useStoredState('ulum.quiz', {});
  const [bookmarks, setBookmarks] = useStoredState('ulum.bookmarks', []);
  const [streak, setStreak] = useStoredState('ulum.streak', { last: null, count: 0 });

  const touch = () => setStreak(nextStreak);
  const api = {
    lessons, quiz, bookmarks, streak,
    completeLesson: id => { touch(); setLessons(l => (l.includes(id) ? l : [...l, id])); },
    answerQuiz: (id, correct) => { touch(); setQuiz(q => ({ ...q, [id]: q[id] || correct })); },
    toggleBookmark: key => setBookmarks(b => (b.includes(key) ? b.filter(k => k !== key) : [...b, key])),
    reset: () => { setLessons([]); setQuiz({}); setStreak({ last: null, count: 0 }); },
  };
  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

export const useProgress = () => useContext(ProgressContext);
