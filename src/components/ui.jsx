// عناصر واجهة صغيرة مشتركة
export function SectionTitle({ children, sub }) {
  return (
    <div className="mb-3 mt-6">
      <h2 className="text-xl font-bold text-emerald-deep dark:text-gold">{children}</h2>
      {sub && <p className="text-sm text-slate-500 dark:text-slate-400">{sub}</p>}
    </div>
  );
}

const GRADE_STYLE = {
  'صحيح': 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300',
  'حسن': 'bg-sky-600/15 text-sky-700 dark:text-sky-300',
  'ضعيف الإسناد': 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};
export const GradeBadge = ({ grade }) => <span className={`chip ${GRADE_STYLE[grade] || GRADE_STYLE[Object.keys(GRADE_STYLE).find(k => grade.startsWith(k))] || 'bg-slate-500/15'}`}>{grade.startsWith('ضعيف') ? '⚠' : '✓'} {grade}</span>;

export function TypeBadge({ type }) {
  const makki = type === 'مكية';
  return <span className={`chip ${makki ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'}`}>{type}</span>;
}

export function ProgressRing({ value, size = 64 }) {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="6" className="stroke-black/10 dark:stroke-white/10" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-gold transition-all duration-700" strokeDasharray={c} strokeDashoffset={c * (1 - value)} />
    </svg>
  );
}
