import {
  BarChart3,
  Boxes,
  Database,
  LayoutDashboard,
  Lightbulb,
  Package,
  ShoppingCart,
  Store,
  Users,
  X,
} from 'lucide-react';
import { NavSection, StorageBackend } from '../../types/retail';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  lowStockCount: number;
  insightsCount: number;
  backend: StorageBackend;
  onOpenStorageModal: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'sales', label: 'Sales Management', icon: ShoppingCart },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'insights', label: 'Smart Insights', icon: Lightbulb },
];

export function Sidebar({
  activeSection,
  onSelect,
  mobileOpen,
  onCloseMobile,
  lowStockCount,
  insightsCount,
  backend,
  onOpenStorageModal,
}: SidebarProps) {
  const handleNav = (id: NavSection) => {
    onSelect(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-[#0c1e3e] text-white shadow-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-950/30">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">Smart Retail</h1>
              <p className="text-[11px] font-medium text-emerald-300/90">Sales Analysis System</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Store Operations
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4.5 w-4.5 ${active ? 'text-emerald-400' : 'text-slate-400'}`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'inventory' && lowStockCount > 0 && (
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                    {lowStockCount}
                  </span>
                )}
                {item.id === 'insights' && insightsCount > 0 && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                    {insightsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Storage Status Footer */}
        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={onOpenStorageModal}
            className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:bg-white/10"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-white">
                <Database className="h-3.5 w-3.5 text-emerald-400" />
                {backend === 'supabase' ? 'Supabase Connected' : 'Local Demo Storage'}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  backend === 'supabase' ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-300/80">
              {backend === 'supabase'
                ? 'Live PostgreSQL cloud sync active'
                : 'Click for cloud sync & demo options'}
            </p>
          </button>
        </div>
      </aside>
    </>
  );
}
