import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Info,
  Lightbulb,
  TrendingUp,
} from 'lucide-react';
import { useRetail } from '../context/RetailContext';
import { NavSection, SmartInsight } from '../types/retail';
import { generateSmartInsights } from '../utils/analytics';

interface SmartInsightsPageProps {
  onNavigate: (section: NavSection) => void;
}

const STYLE_MAP: Record<
  SmartInsight['type'],
  {
    border: string;
    bg: string;
    iconBg: string;
    badge: string;
    Icon: typeof TrendingUp;
  }
> = {
  positive: {
    border: 'border-emerald-200',
    bg: 'bg-white',
    iconBg: 'bg-emerald-100 text-emerald-700',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: TrendingUp,
  },
  warning: {
    border: 'border-amber-200',
    bg: 'bg-white',
    iconBg: 'bg-amber-100 text-amber-700',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    Icon: AlertTriangle,
  },
  critical: {
    border: 'border-rose-200',
    bg: 'bg-rose-50/30',
    iconBg: 'bg-rose-100 text-rose-700',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    Icon: AlertOctagon,
  },
  info: {
    border: 'border-blue-200',
    bg: 'bg-white',
    iconBg: 'bg-blue-100 text-blue-900',
    badge: 'bg-blue-50 text-blue-900 border-blue-200',
    Icon: Info,
  },
};

const TARGET_SECTION: Record<SmartInsight['category'], { label: string; nav: NavSection }> = {
  sales: { label: 'Open Sales History', nav: 'sales' },
  inventory: { label: 'Manage Inventory', nav: 'inventory' },
  profit: { label: 'Profit Analytics', nav: 'analytics' },
  customers: { label: 'View Customers', nav: 'customers' },
};

export function SmartInsightsPage({ onNavigate }: SmartInsightsPageProps) {
  const { products, sales, customers, currency } = useRetail();
  const [catFilter, setCatFilter] = useState<'all' | SmartInsight['category']>('all');

  const insights = useMemo(
    () => generateSmartInsights(products, sales, customers, currency),
    [products, sales, customers, currency]
  );

  const visibleInsights = useMemo(
    () =>
      catFilter === 'all' ? insights : insights.filter((i) => i.category === catFilter),
    [insights, catFilter]
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0c1e3e] to-[#173972] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md">
              <Lightbulb className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Automated Business Intelligence</h3>
              <p className="mt-1 max-w-2xl text-sm text-slate-200">
                Every insight below is dynamically calculated in real time from your live product
                catalog, recorded sales, profit margins, and customer history.
              </p>
            </div>
          </div>
          <span className="self-start rounded-full bg-emerald-500/20 px-3.5 py-1.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
            {insights.length} Live Insights Generated
          </span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', 'All Insights'],
            ['sales', 'Sales Trends'],
            ['inventory', 'Inventory Alerts'],
            ['profit', 'Profit Margins'],
            ['customers', 'Customer Loyalty'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setCatFilter(key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              catFilter === key
                ? 'bg-[#0c1e3e] text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Insights Grid */}
      {visibleInsights.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No insights generated for this category yet. Record more sales or add products to unlock
          patterns.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleInsights.map((ins) => {
            const cfg = STYLE_MAP[ins.type];
            const Icon = cfg.Icon;
            const action = TARGET_SECTION[ins.category];

            return (
              <div
                key={ins.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 shadow-xs transition hover:shadow-md ${cfg.border} ${cfg.bg}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cfg.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {ins.category}
                        </span>
                        <h4 className="text-base font-bold text-slate-900">{ins.title}</h4>
                      </div>
                    </div>
                    {ins.metric && (
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${cfg.badge}`}
                      >
                        {ins.metric}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{ins.message}</p>
                </div>

                <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(action.nav)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0c1e3e] transition hover:text-emerald-700"
                  >
                    {action.label} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
