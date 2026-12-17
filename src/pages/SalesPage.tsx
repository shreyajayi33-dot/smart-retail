import { useMemo, useState } from 'react';
import { Download, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useRetail } from '../context/RetailContext';
import { Sale } from '../types/retail';
import { computeSalesKPIs } from '../utils/analytics';
import {
  csvEscape,
  formatCurrency,
  formatDisplayDate,
  formatNumber,
} from '../utils/formatters';

interface SalesPageProps {
  onOpenNewSale: () => void;
  onEditSale: (sale: Sale) => void;
}

export function SalesPage({ onOpenNewSale, onEditSale }: SalesPageProps) {
  const { sales, currency, removeSale } = useRetail();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [deletingSale, setDeletingSale] = useState<Sale | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(sales.map((s) => s.category))).sort(),
    [sales]
  );

  const filteredSales = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sales.filter((s) => {
      if (categoryFilter !== 'ALL' && s.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.productName.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.saleDate.includes(q)
      );
    });
  }, [sales, searchQuery, categoryFilter]);

  const summary = useMemo(() => computeSalesKPIs(filteredSales), [filteredSales]);

  const handleConfirmDelete = async () => {
    if (!deletingSale) return;
    setDeleting(true);
    try {
      await removeSale(deletingSale.id);
      setDeletingSale(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Sale ID',
      'Date',
      'Product',
      'Category',
      'Customer',
      'Quantity',
      'Selling Price',
      'Purchase Cost',
      'Total Revenue',
      'Profit',
    ];
    const rows = filteredSales.map((s) =>
      [
        s.id,
        s.saleDate,
        s.productName,
        s.category,
        s.customerName,
        s.quantity,
        s.sellingPrice,
        s.purchaseCost,
        s.totalRevenue,
        s.profit,
      ]
        .map(csvEscape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smart-retail-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Search Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product, customer, ID, or date..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-900 focus:bg-white"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-900"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredSales.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onOpenNewSale}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0c1e3e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950"
          >
            <Plus className="h-4 w-4 text-emerald-400" />
            Add New Sale
          </button>
        </div>
      </div>

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Matching Sales
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {formatNumber(summary.totalOrders)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Units Sold
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {formatNumber(summary.productsSold)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Revenue
          </p>
          <p className="mt-1 text-xl font-bold text-[#0c1e3e]">
            {formatCurrency(summary.totalRevenue, currency)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
            Net Profit
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-700">
            {formatCurrency(summary.totalProfit, currency)}
          </p>
        </div>
      </div>

      {/* Searchable Sales History Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Sale ID & Date</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5 text-right">Qty</th>
                <th className="px-4 py-3.5 text-right">Sell Price</th>
                <th className="px-4 py-3.5 text-right">Cost</th>
                <th className="px-4 py-3.5 text-right">Revenue</th>
                <th className="px-4 py-3.5 text-right">Profit</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-slate-500">
                    No sales records match your search.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{sale.id}</p>
                      <p className="text-xs text-slate-500">{formatDisplayDate(sale.saleDate)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800">{sale.productName}</p>
                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {sale.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{sale.customerName}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-800">
                      {sale.quantity}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-600">
                      {formatCurrency(sale.sellingPrice, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-500">
                      {formatCurrency(sale.purchaseCost, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-[#0c1e3e]">
                      {formatCurrency(sale.totalRevenue, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          sale.profit >= 0
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {formatCurrency(sale.profit, currency)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditSale(sale)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-900"
                          title="Edit sale"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingSale(sale)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete sale"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deletingSale)}
        title="Delete Sale Record"
        message={
          deletingSale
            ? `Are you sure you want to delete sale ${deletingSale.id} (${deletingSale.productName}, ${deletingSale.quantity} units)? The sold quantity will be restored to product stock.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingSale(null)}
      />
    </div>
  );
}
