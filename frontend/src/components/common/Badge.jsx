import { cn } from '../../utils/cn';

function Badge({ tone = 'muted', children, className }) {
  const base = 'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.65rem] font-semibold';

  const varian = {
    navy: 'bg-navy-900 text-white border-transparent',
    muted: 'bg-navy-50 text-navy-600 border-navy-100',
    primary: 'bg-primary-500 text-white border-transparent',
    outline: 'bg-white text-navy-700 border-navy-200',
  };

  return (
    <span className={cn(base, varian[tone], className)} aria-hidden="true">
      {children}
    </span>
  );
}

export default Badge;