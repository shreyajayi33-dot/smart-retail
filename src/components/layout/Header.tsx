import { Menu, Plus, RefreshCw } from 'lucide-react';
import { CurrencyCode, NavSection } from '../../types/retail';

interface HeaderProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (code: CurrencyCode) => void;
  onQuickAddSale: () => void;
  onRefresh: () => void;
  loading: boolean;
}

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Store Dashboard',
    subtitle: 'Real-time overview of revenue, profit, inventory, and daily retail trends',
  },
  sales: {
    title: 'Sales Management',
    subtitle: 'Record new transactions, calculate profit automatically, and manage sales history',
  },
  products: {
    title: 'Product Catalog',
    subtitle: 'Manage SKUs, pricing, profit margins, and stock thresholds',
  },
  analytics: {
    title: 'Analytics & Reports',
    subtitle: 'Interactive revenue, expense, category, and product performance reports',
  },
  inventory: {
    title: 'Inventory & Restocking',
    subtitle: 'Monitor stock levels, low-stock alerts, and smart restocking suggestions',
  },
  customers: {
    title: 'Customer Analysis',
    subtitle: 'Track buyer profiles, repeat customers, and top spenders',
  },
  insights: {
    title: 'Smart Retail Insights',
    subtitle: 'Automated recommendations computed directly from your live store data',
  },
};

export function Header({
  activeSection,
  onOpenMobileMenu,
  currency,
  onChangeCurrency,
  onQuickAddSale,
  onRefresh,
  loading,
}: HeaderProps) {
  const meta = SECTION_META[activeSection];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {meta.title}
            </h2>
            <p className="hidden text-xs text-slate-500 sm:block">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <select
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            aria-label="Display currency"
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-blue-900"
          >
            <option value="USD">USD ($)</option>
            <option value="INR">INR (₹)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Refresh data"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onQuickAddSale}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0c1e3e] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-950 sm:text-sm"
          >
            <Plus className="h-4 w-4 text-emerald-400" />
            <span>Record Sale</span>
          </button>
        </div>
      </div>
    </header>
  );
}
