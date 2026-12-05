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
    <nav className="islamic-nav fixed inset-x-0 bottom-0 z-30 rounded-t-[1.5rem] pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto grid max-w-3xl grid-cols-5">
        {ITEMS.map(({ id, label, Icon }) => {
          const on = active === id;
          return (
            <li key={id}>
              <a href={`#/${id}`} className={`flex flex-col items-center gap-1 py-2.5 text-xs font-bold transition ${on ? 'text-[#F5D77A] drop-shadow' : 'text-[#F3EBD3]/90 hover:text-white'}`}>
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
