import { Moon, Search, Sun } from 'lucide-react';
import { useProgress } from '../hooks/progress.jsx';

export default function Header({ dark, onToggleDark }) {
  const { streak } = useProgress();
  return (
    <header className="islamic-header sticky top-0 z-30 rounded-b-[2rem] text-[#E2C26B]">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-6 sm:gap-3 sm:px-4 sm:py-7">
        <a href="#/" className="flex min-w-0 flex-1 items-center">
          {/* الشعار يحمل اسم التطبيق، والعنوان النصي للقارئات الشاشية */}
          <h1 className="sr-only">علوم القرآن</h1>
          <img src="./header-logo.webp" alt="علوم القرآن" width="334" height="96" className="h-auto max-h-16 w-full max-w-[13rem] object-contain object-right drop-shadow-lg sm:max-h-20 sm:max-w-[18rem]" />
        </a>
        <span className="chip shrink-0 bg-black/25 text-[#E2C26B] ring-1 ring-[#E2C26B]/40" title="أيام متتالية">🔥 {streak.count}</span>
        <a href="https://anubisland.github.io/sharia-sciences-hub/" target="_top" aria-label="العودة إلى بوابة العلوم الشرعية" title="العودة إلى البوابة الجامعة" className="btn shrink-0 !p-2 ring-1 ring-[#E2C26B]/50 bg-white/10 hover:bg-white/20 text-base leading-none">🏛️</a>
        <a href="#/search" aria-label="بحث" className="btn shrink-0 !p-2 ring-1 ring-[#E2C26B]/50 bg-white/10 hover:bg-white/20"><Search size={18} /></a>
        <button onClick={onToggleDark} aria-label="تبديل الوضع" className="btn shrink-0 !p-2 ring-1 ring-[#E2C26B]/50 bg-white/10 hover:bg-white/20">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
