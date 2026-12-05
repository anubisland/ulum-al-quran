import { Moon, Search, Sun } from 'lucide-react';
import { useProgress } from '../hooks/progress.jsx';

export default function Header({ dark, onToggleDark }) {
  const { streak } = useProgress();
  return (
    <header className="islamic-header sticky top-0 z-30 text-[#E2C26B]">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <a href="#/" className="shrink-0">
          {/* الشعار يحمل اسم التطبيق، والعنوان النصي للقارئات الشاشية */}
          <h1 className="sr-only">علوم القرآن</h1>
          <img src="./header-logo.webp" alt="علوم القرآن" width="195" height="56" className="h-12 w-auto sm:h-14" />
        </a>
        <span className="chip ms-auto bg-black/25 text-[#E2C26B] ring-1 ring-[#E2C26B]/40" title="أيام متتالية">🔥 {streak.count}</span>
        <a href="#/search" aria-label="بحث" className="btn !p-2 ring-1 ring-[#E2C26B]/50 bg-white/10 hover:bg-white/20"><Search size={18} /></a>
        <button onClick={onToggleDark} aria-label="تبديل الوضع" className="btn !p-2 ring-1 ring-[#E2C26B]/50 bg-white/10 hover:bg-white/20">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
