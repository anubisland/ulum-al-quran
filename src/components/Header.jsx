import { Moon, Search, Sun } from 'lucide-react';
import { useProgress } from '../hooks/progress.jsx';

export default function Header({ dark, onToggleDark }) {
  const { streak } = useProgress();
  return (
    <header className="sticky top-0 z-30 border-b border-gold/20 bg-parchment/85 backdrop-blur dark:bg-[#06100d]/85">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <a href="#/" className="flex items-center gap-2">
          <img src="./icon.svg" alt="" className="h-9 w-9" />
          <div>
            <h1 className="text-lg font-bold leading-tight text-emerald-deep dark:text-gold">علوم القرآن</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">تعلّم · تدبّر · أتقن</p>
          </div>
        </a>
        <span className="chip ms-auto bg-gold/15 text-gold" title="أيام متتالية">🔥 {streak.count}</span>
        <a href="#/search" aria-label="بحث" className="btn-ghost !p-2"><Search size={18} /></a>
        <button onClick={onToggleDark} aria-label="تبديل الوضع" className="btn-ghost !p-2">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
