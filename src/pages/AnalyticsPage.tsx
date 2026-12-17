import { useMemo, useState } from 'react';
import { Calendar, Filter, RotateCcw } from 'lucide-react';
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
import { useRetail } from '../context/RetailContext';
import {
  computeCategoryPerformance,
  computeDailyMetrics,
  computeMonthlyMetrics,
  computeProductPerformance,
  computeSalesKPIs,
  computeWeeklyMetrics,
} from '../utils/analytics';
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
  toISODate,
} from '../utils/formatters';

const PIE_COLORS = ['#0c1e3e', '#10b981', '#1d4ed8', '#059669', '#64748b', '#0ea5e9'];

type DatePreset = 'all' | 'this_month' | 'last_30' | 'last_7' | 'custom';

export function AnalyticsPage() {
  const { sales, products, currency } = useRetail();
  const [preset, setPreset] = useState<DatePreset>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [granularity, setGranularity] = useState<'daily' | 'weekly'>('daily');

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category).concat(sales.map((s) => s.category)))).sort(),
    [products, sales]
  );

  const handlePresetChange = (next: DatePreset) => {
    setPreset(next);
    const now = new Date();
    if (next === 'all') {
      setStartDate('');
      setEndDate('');
    } else if (next === 'this_month') {
      setStartDate(toISODate(new Date(now.getFullYear(), now.getMonth(), 1)));
      setEndDate(toISODate(now));
    } else if (next === 'last_30') {
      const past = new Date(now);
      past.setDate(past.getDate() - 30);
      setStartDate(toISODate(past));
      setEndDate(toISODate(now));
    } else if (next === 'last_7') {
      const past = new Date(now);
      past.setDate(past.getDate() - 7);
      setStartDate(toISODate(past));
      setEndDate(toISODate(now));
    }
  };

  const filteredSales = useMemo(() => {
    return sales.filter((s) => {
      if (categoryFilter !== 'ALL' && s.category !== categoryFilter) return false;
      if (startDate && s.saleDate < startDate) return false;
      if (endDate && s.saleDate > endDate) return false;
      return true;
    });
  }, [sales, categoryFilter, startDate, endDate]);

  const filteredProducts = useMemo(() => {
    if (categoryFilter === 'ALL') return products;
    return products.filter((p) => p.category === categoryFilter);
  }, [products, categoryFilter]);

  const kpis = useMemo(() => computeSalesKPIs(filteredSales), [filteredSales]);
  const monthlyMetrics = useMemo(() => computeMonthlyMetrics(filteredSales), [filteredSales]);
  const dailyMetrics = useMemo(() => computeDailyMetrics(filteredSales, 30), [filteredSales]);
  const weeklyMetrics = useMemo(() => computeWeeklyMetrics(filteredSales), [filteredSales]);
  const allProductPerf = useMemo(
    () => computeProductPerformance(filteredSales, filteredProducts, true),
    [filteredSales, filteredProducts]
  );
  const bestSelling = useMemo(
    () => allProductPerf.filter((p) => p.unitsSold > 0).slice(0, 6),
    [allProductPerf]
  );
  const leastSelling = useMemo(
    () => [...allProductPerf].sort((a, b) => a.unitsSold - b.unitsSold || a.revenue - b.revenue).slice(0, 6),
    [allProductPerf]
  );
  const categoryStats = useMemo(() => computeCategoryPerformance(filteredSales), [filteredSales]);

  const resetFilters = () => {
    setPreset('all');
    setStartDate('');
    setEndDate('');
    setCategoryFilter('ALL');
  };

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-blue-950" />
            <h3 className="text-sm font-bold text-slate-900">Report Filters</h3>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Quick Date Range
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All Time'],
                  ['this_month', 'This Month'],
                  ['last_30', 'Last 30d'],
                  ['last_7', 'Last 7d'],
                ] as [DatePreset, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handlePresetChange(key)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    preset === key
                      ? 'bg-[#0c1e3e] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Calendar className="h-3 w-3" /> From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setPreset('custom');
                setStartDate(e.target.value);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-900"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Calendar className="h-3 w-3" /> To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setPreset('custom');
                setEndDate(e.target.value);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Product Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-900"
            >
              <option value="ALL">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Filtered Financial Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase text-slate-500">Filtered Revenue</p>
          <p className="mt-1 text-2xl font-bold text-[#0c1e3e]">
            {formatCurrency(kpis.totalRevenue, currency)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">{formatNumber(kpis.totalOrders)} orders</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase text-slate-500">Purchase Expenses (COGS)</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">
            {formatCurrency(kpis.totalCost, currency)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {formatNumber(kpis.productsSold)} units cost
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase text-emerald-800">Net Profit</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {formatCurrency(kpis.totalProfit, currency)}
          </p>
          <p className="mt-0.5 text-xs text-emerald-700">Gross retail earnings</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase text-slate-500">Profit Margin</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatPercent(kpis.profitMargin)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Avg ticket {formatCurrency(kpis.avgOrderValue, currency)}
          </p>
        </div>
      </div>

      {/* Row 1: Monthly Revenue Comparison + Revenue vs Expenses */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Monthly Revenue Comparison</h3>
          <p className="mb-4 text-xs text-slate-500">
            Track monthly sales growth across the selected period
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyMetrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#475569' }}
                  tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenue" name="Monthly Revenue" fill="#0c1e3e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Revenue vs Expenses & Profit</h3>
          <p className="mb-4 text-xs text-slate-500">
            Compare gross revenue against purchase cost and net profit
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyMetrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#475569' }}
                  tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#0c1e3e" radius={[5, 5, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses (Cost)" fill="#94a3b8" radius={[5, 5, 0, 0]} />
                <Bar dataKey="profit" name="Net Profit" fill="#10b981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Weekly & Daily Sales Analysis + Category-Wise Sales Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Weekly & Daily Sales Analysis
              </h3>
              <p className="text-xs text-slate-500">
                Switch between daily and weekly performance curves
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setGranularity('daily')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  granularity === 'daily'
                    ? 'bg-[#0c1e3e] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Daily
              </button>
              <button
                type="button"
                onClick={() => setGranularity('weekly')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  granularity === 'weekly'
                    ? 'bg-[#0c1e3e] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Weekly
              </button>
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={granularity === 'daily' ? dailyMetrics : weeklyMetrics}>
                <defs>
                  <linearGradient id="anaRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c1e3e" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0c1e3e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="anaProf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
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
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#0c1e3e"
                  strokeWidth={2.5}
                  fill="url(#anaRev)"
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  name="Profit"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#anaProf)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category-Wise Sales Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h3 className="text-base font-bold text-slate-900">Category-Wise Sales Distribution</h3>
          <p className="mb-2 text-xs text-slate-500">Revenue and profit margin by category</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryStats}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {categoryStats.map((c, idx) => (
                    <Cell key={c.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-2">
            {categoryStats.map((cat, idx) => (
              <div
                key={cat.category}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {cat.category}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(cat.revenue, currency)} ({formatPercent(cat.marginPercent)} margin)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Profit Analysis by Category + Best-Selling & Least-Selling Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profit Analysis by Category */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Profit Analysis by Category</h3>
          <p className="mb-4 text-xs text-slate-500">Total net profit generated per category</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={120}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                />
                <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best-Selling Products */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Best-Selling Products</h3>
          <p className="mb-4 text-xs text-slate-500">Highest units moved in selected range</p>
          {bestSelling.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No sales in this range.</p>
          ) : (
            <div className="space-y-3">
              {bestSelling.map((p, idx) => (
                <div
                  key={p.productId}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {idx + 1}. {p.productName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatCurrency(p.revenue, currency)} rev •{' '}
                      <span className="text-emerald-700">
                        {formatCurrency(p.profit, currency)} profit
                      </span>
                    </p>
                  </div>
                  <span className="ml-2 shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                    {p.unitsSold} sold
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Least-Selling Products */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Least-Selling Products</h3>
          <p className="mb-4 text-xs text-slate-500">
            Slow movers that may need discounts or bundling
          </p>
          {leastSelling.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No products available.</p>
          ) : (
            <div className="space-y-3">
              {leastSelling.map((p) => (
                <div
                  key={p.productId}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {p.productName}
                    </p>
                    <p className="text-xs text-slate-500">{p.category}</p>
                  </div>
                  <span
                    className={`ml-2 shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      p.unitsSold === 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {p.unitsSold} sold
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
