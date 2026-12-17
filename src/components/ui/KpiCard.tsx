import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  badge?: string;
  badgeTone?: 'positive' | 'negative' | 'warning' | 'neutral';
  icon: LucideIcon;
  accent?: 'navy' | 'emerald' | 'amber' | 'slate';
  onClick?: () => void;
}

const ACCENT_CLASSES = {
  navy: 'bg-blue-950 text-white',
  emerald: 'bg-emerald-600 text-white',
  amber: 'bg-amber-500 text-white',
  slate: 'bg-slate-800 text-white',
};

const BADGE_CLASSES = {
  positive: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  negative: 'bg-rose-50 text-rose-700 border-rose-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function KpiCard({
  title,
  value,
  subtitle,
  badge,
  badgeTone = 'positive',
  icon: Icon,
  accent = 'navy',
  onClick,
}: KpiCardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-md ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs ${ACCENT_CLASSES[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {(subtitle || badge) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {subtitle && <span className="text-xs text-slate-500">{subtitle}</span>}
          {badge && (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${BADGE_CLASSES[badgeTone]}`}
            >
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
