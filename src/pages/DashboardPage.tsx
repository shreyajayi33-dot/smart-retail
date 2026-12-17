import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Lightbulb,
  PackageCheck,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCard } from '../components/ui/KpiCard';
import { StockBadge } from '../components/ui/StockBadge';
import { useRetail } from '../context/RetailContext';
import { NavSection } from '../types/retail';
import {
  computeCategoryPerformance,
  computeDailyMetrics,
  computeMonthlyMetrics,
  computeProductPerformance,
  computeSalesKPIs,
  generateSmartInsights,
  getStockStatus,
} from '../utils/analytics';
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from '../utils/formatters';

const CHART_COLORS = ['#0c1e3e', '#10b981', '#1d4ed8', '#059669', '#64748b', '#0ea5e9'];

interface DashboardPageProps {
  onNavigate: (section: NavSection) => void;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { products, sales, customers, currency } = useRetail();

  const kpis = useMemo(() => computeSalesKPIs(sales), [sales]);
  const monthlyData = useMemo(() => computeMonthlyMetrics(sales), [sales]);
  const dailyData = useMemo(() => computeDailyMetrics(sales, 14), [sales]);
  const topProducts = useMemo(
    () => computeProductPerformance(sales, products, false).slice(0, 6),
    [sales, products]
  );
  const categoryData = useMemo(() => computeCategoryPerformance(sales), [sales]);
  const lowStockProducts = useMemo(
    () =>
      products
        .filter((p) => getStockStatus(p) !== 'in_stock')
        .sort((a, b) => a.stock - b.stock),
    [products]
  );
  const insights = useMemo(
    () => generateSmartInsights(products, sales, customers, currency).slice(0, 3),
    [products, sales, customers, currency]
  );

  const monthGrowthBadge = useMemo(() => {
    if (monthlyData.length < 2) return undefined;
    const prev = monthlyData[monthlyData.length - 2].revenue;
    const curr = monthlyData[monthlyData.length - 1].revenue;
    if (prev <= 0) return undefined;
    const pct = ((curr - prev) / prev) * 100;
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}% vs last mo`;
  }, [monthlyData]);

  const maxUnitsTop = topProducts[0]?.unitsSold || 1;

  return (
    <div className="space-y-6">
      {/* 5 Core KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard
          title="Total Revenue"
          value={formatCurrency(kpis.totalRevenue, currency)}
          subtitle={`Avg order ${formatCurrency(kpis.avgOrderValue, currency)}`}
          badge={monthGrowthBadge}
          badgeTone={monthGrowthBadge?.startsWith('-') ? 'negative' : 'positive'}
          icon={DollarSign}
          accent="navy"
          onClick={() => onNavigate('sales')}
        />
        <KpiCard
          title="Total Profit"
          value={formatCurrency(kpis.totalProfit, currency)}
          subtitle="Net gross profit"
          badge={`${formatPercent(kpis.profitMargin)} margin`}
          badgeTone="positive"
          icon={TrendingUp}
          accent="emerald"
          onClick={() => onNavigate('analytics')}
        />
        <KpiCard
          title="Total Orders"
          value={formatNumber(kpis.totalOrders)}
          subtitle="Completed sales"
          icon={ShoppingBag}
          accent="navy"
          onClick={() => onNavigate('sales')}
        />
        <KpiCard
          title="Products Sold"
          value={formatNumber(kpis.productsSold)}
          subtitle="Total units moved"
          icon={PackageCheck}
          accent="slate"
          onClick={() => onNavigate('products')}
        />
        <KpiCard
          title="Low Stock Products"
          value={formatNumber(lowStockProducts.length)}
          subtitle="Needs restocking"
          badge={lowStockProducts.length > 0 ? 'Action needed' : 'All healthy'}
          badgeTone={lowStockProducts.length > 0 ? 'warning' : 'positive'}
          icon={AlertTriangle}
          accent={lowStockProducts.length > 0 ? 'amber' : 'emerald'}
          onClick={() => onNavigate('inventory')}
        />
      </div>

      {/* Smart Insights Strip */}
      {insights.length > 0 && (
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-[#0c1e3e] to-[#133163] p-5 text-white shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                <Lightbulb className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-tight">Smart Retail Insights</h3>
                <p className="text-xs text-slate-300">
                  Live highlights calculated from your current inventory & sales
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('insights')}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-white/20"
            >
              View All Insights <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="rounded-xl border border-white/10 bg-white/8 p-3.5 backdrop-blur-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-300">{ins.title}</span>
                  {ins.metric && (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-200">
                      {ins.metric}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-100">{ins.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Row 1: Monthly Sales Overview + Daily Sales Trends */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Sales Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Monthly Sales Overview</h3>
              <p className="text-xs text-slate-500">Revenue and profit comparison by month</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-blue-900 hover:text-emerald-700"
            >
              Deep Dive →
            </button>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#475569' }}
                  tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#e2e8f0',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.08)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#0c1e3e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Sales Trends */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Daily Sales Trends</h3>
              <p className="text-xs text-slate-500">Recent 14 active sales days</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              Revenue & Profit
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c1e3e" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0c1e3e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#475569' }}
                  tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#e2e8f0',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#0c1e3e"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  name="Profit"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#profGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Top-Selling Products + Sales by Product Category + Low Stock Watchlist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top-Selling Products */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Top-Selling Products</h3>
              <p className="text-xs text-slate-500">Ranked by total units sold</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-xs font-semibold text-blue-900 hover:text-emerald-700"
            >
              Catalog →
            </button>
          </div>
          {topProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No sales recorded yet.</p>
          ) : (
            <div className="space-y-3.5">
              {topProducts.map((item, idx) => {
                const pct = Math.round((item.unitsSold / maxUnitsTop) * 100);
                return (
                  <div key={item.productId} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700">
                          {idx + 1}
                        </span>
                        <span className="truncate font-semibold text-slate-800">
                          {item.productName}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-slate-700">
                        {item.unitsSold} units • {formatCurrency(item.revenue, currency)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0c1e3e] to-emerald-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sales by Product Category */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
          <div className="mb-2">
            <h3 className="text-base font-bold text-slate-900">Sales by Product Category</h3>
            <p className="text-xs text-slate-500">Revenue share across categories</p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {categoryData.map((entry, idx) => (
                    <Cell
                      key={entry.category}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5">
            {categoryData.slice(0, 5).map((cat, idx) => (
              <div key={cat.category} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-700">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  <span className="truncate font-medium">{cat.category}</span>
                </span>
                <span className="font-semibold text-slate-900">
                  {formatPercent(cat.sharePercent)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Watchlist */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Stock Alerts</h3>
              <p className="text-xs text-slate-500">Low & out-of-stock items</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="text-xs font-semibold text-blue-900 hover:text-emerald-700"
            >
              Restock →
            </button>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-xs font-medium text-emerald-700">
              All products are sufficiently stocked!
            </div>
          ) : (
            <div className="space-y-2.5">
              {lowStockProducts.slice(0, 5).map((prod) => (
                <div
                  key={prod.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">{prod.name}</p>
                    <p className="text-[11px] text-slate-500">Min threshold: {prod.lowStockThreshold}</p>
                  </div>
                  <StockBadge status={getStockStatus(prod)} stock={prod.stock} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
