import { BookOpen, Home, Map, Network, Trophy } from 'lucide-react';

const ITEMS = [
  { id: '', label: 'الرئيسية', Icon: Home },
  { id: 'mushaf', label: 'المصحف', Icon: BookOpen },
  { id: 'timeline', label: 'الوحي', Icon: Map },
  { id: 'tree', label: 'الشجرة', Icon: Network },
  { id: 'quiz', label: 'الاختبارات', Icon: Trophy },
];

export default function BottomNav({ current }) {
  const active = current === 'lesson' ? 'tree' : current;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/20 bg-parchment/90 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:bg-[#06100d]/90">
      <ul className="mx-auto grid max-w-3xl grid-cols-5">
        {ITEMS.map(({ id, label, Icon }) => {
          const on = active === id;
          return (
            <li key={id}>
              <a href={`#/${id}`} className={`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold transition ${on ? 'text-emerald-deep dark:text-gold' : 'text-slate-400'}`}>
                <Icon size={21} strokeWidth={on ? 2.4 : 1.8} />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
