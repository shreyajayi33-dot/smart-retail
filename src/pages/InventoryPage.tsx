import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  PackagePlus,
  Search,
} from 'lucide-react';
import { KpiCard } from '../components/ui/KpiCard';
import { Modal } from '../components/ui/Modal';
import { StockBadge } from '../components/ui/StockBadge';
import { useRetail } from '../context/RetailContext';
import { Product, StockStatus } from '../types/retail';
import { computeRestockRecommendations, getStockStatus } from '../utils/analytics';
import { formatCurrency, formatNumber } from '../utils/formatters';

export function InventoryPage() {
  const { products, sales, currency, restockItem } = useRetail();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StockStatus>('ALL');
  const [restockingProduct, setRestockingProduct] = useState<Product | null>(null);
  const [restockQty, setRestockQty] = useState('20');
  const [submitting, setSubmitting] = useState(false);

  const inventoryStats = useMemo(() => {
    let totalUnits = 0;
    let totalInventoryValue = 0;
    let lowCount = 0;
    let outCount = 0;

    for (const p of products) {
      totalUnits += p.stock;
      totalInventoryValue += p.stock * p.purchasePrice;
      const s = getStockStatus(p);
      if (s === 'low_stock') lowCount++;
      if (s === 'out_of_stock') outCount++;
    }
    return { totalUnits, totalInventoryValue, lowCount, outCount };
  }, [products]);

  const recommendations = useMemo(
    () => computeRestockRecommendations(products, sales),
    [products, sales]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        const s = getStockStatus(p);
        if (statusFilter !== 'ALL' && s !== statusFilter) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.stock - b.stock);
  }, [products, searchQuery, statusFilter]);

  const openRestock = (product: Product, suggested = 20) => {
    setRestockingProduct(product);
    setRestockQty(String(Math.max(1, suggested)));
  };

  const handleConfirmRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockingProduct) return;
    const qty = Math.floor(Number(restockQty));
    if (!Number.isFinite(qty) || qty <= 0) return;

    setSubmitting(true);
    try {
      await restockItem(restockingProduct.id, qty);
      setRestockingProduct(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Stock Units"
          value={formatNumber(inventoryStats.totalUnits)}
          subtitle={`Cost value ${formatCurrency(inventoryStats.totalInventoryValue, currency)}`}
          icon={Boxes}
          accent="navy"
        />
        <KpiCard
          title="Healthy Stock SKUs"
          value={formatNumber(
            products.length - inventoryStats.lowCount - inventoryStats.outCount
          )}
          subtitle="Above minimum threshold"
          icon={CheckCircle2}
          accent="emerald"
        />
        <KpiCard
          title="Low Stock Alerts"
          value={formatNumber(inventoryStats.lowCount)}
          subtitle="Below safety threshold"
          badge={inventoryStats.lowCount > 0 ? 'Reorder soon' : 'Clear'}
          badgeTone={inventoryStats.lowCount > 0 ? 'warning' : 'positive'}
          icon={AlertTriangle}
          accent="amber"
          onClick={() => setStatusFilter('low_stock')}
        />
        <KpiCard
          title="Out-of-Stock Products"
          value={formatNumber(inventoryStats.outCount)}
          subtitle="Zero units available"
          badge={inventoryStats.outCount > 0 ? 'Urgent' : 'None'}
          badgeTone={inventoryStats.outCount > 0 ? 'negative' : 'positive'}
          icon={AlertOctagon}
          accent="slate"
          onClick={() => setStatusFilter('out_of_stock')}
        />
      </div>

      {/* Restocking Recommendations Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Smart Restocking Recommendations
            </h3>
            <p className="text-xs text-slate-500">
              Calculated from 30-day sales velocity, safety threshold, and current available stock
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
            {recommendations.length} item(s) flagged
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center text-sm font-medium text-emerald-700">
            All products have healthy inventory coverage! No immediate restocks required.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {recommendations.map((rec) => (
              <div
                key={rec.product.id}
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  rec.status === 'out_of_stock'
                    ? 'border-rose-200 bg-rose-50/40'
                    : rec.status === 'low_stock'
                      ? 'border-amber-200 bg-amber-50/40'
                      : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{rec.product.name}</p>
                      <p className="text-xs text-slate-500">
                        {rec.product.id} • {rec.product.category}
                      </p>
                    </div>
                    <StockBadge status={rec.status} stock={rec.product.stock} />
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-white p-2.5 text-center text-xs shadow-2xs">
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        30d Sold
                      </p>
                      <p className="font-bold text-slate-800">{rec.unitsSoldLast30Days}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Days Left
                      </p>
                      <p className="font-bold text-slate-800">
                        {rec.estimatedDaysLeft !== null ? `${rec.estimatedDaysLeft}d` : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Suggested
                      </p>
                      <p className="font-bold text-emerald-700">+{rec.recommendedRestockQty}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                  <span className="text-xs text-slate-600">
                    Est. cost:{' '}
                    <span className="font-bold text-slate-900">
                      {formatCurrency(rec.estimatedRestockCost, currency)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => openRestock(rec.product, rec.recommendedRestockQty)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c1e3e] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-950"
                  >
                    <PackagePlus className="h-3.5 w-3.5 text-emerald-400" />
                    Restock Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Stock Tracker Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search inventory..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-4 pl-10 text-sm outline-none focus:border-blue-900 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['ALL', 'All Items'],
                ['out_of_stock', 'Out of Stock'],
                ['low_stock', 'Low Stock'],
                ['in_stock', 'In Stock'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === key
                    ? 'bg-[#0c1e3e] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">SKU / Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Available Stock</th>
                <th className="px-4 py-3.5 text-right">Threshold</th>
                <th className="px-4 py-3.5 text-right">Stock Value</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((p) => {
                const status = getStockStatus(p);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{p.name}</p>
                      <p className="font-mono text-xs text-slate-500">{p.id}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{p.category}</td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900">{p.stock}</td>
                    <td className="px-4 py-3.5 text-right text-slate-500">
                      {p.lowStockThreshold}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-slate-700">
                      {formatCurrency(p.stock * p.purchasePrice, currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StockBadge status={status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openRestock(p, Math.max(15, p.lowStockThreshold * 2 - p.stock))}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        <PackagePlus className="h-3.5 w-3.5" /> Add Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Restock Modal */}
      <Modal
        open={Boolean(restockingProduct)}
        onClose={() => setRestockingProduct(null)}
        title="Restock Product"
        subtitle={
          restockingProduct
            ? `Add incoming inventory for ${restockingProduct.name}`
            : undefined
        }
        maxWidth="md"
      >
        {restockingProduct && (
          <form onSubmit={handleConfirmRestock} className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-3.5 text-sm">
              <p className="text-slate-600">
                Current Available Stock:{' '}
                <span className="font-bold text-slate-900">{restockingProduct.stock} units</span>
              </p>
              <p className="mt-1 text-slate-600">
                Purchase Cost / Unit:{' '}
                <span className="font-bold text-slate-900">
                  {formatCurrency(restockingProduct.purchasePrice, currency)}
                </span>
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Units to Add *
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={restockQty}
                onChange={(e) => setRestockQty(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
              />
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">New Stock Level:</span>
                <span className="font-bold text-emerald-700">
                  {restockingProduct.stock + (Number(restockQty) || 0)} units
                </span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-slate-600">Estimated Restock Cost:</span>
                <span className="font-bold text-[#0c1e3e]">
                  {formatCurrency(
                    (Number(restockQty) || 0) * restockingProduct.purchasePrice,
                    currency
                  )}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRestockingProduct(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#0c1e3e] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-50"
              >
                {submitting ? 'Updating...' : 'Confirm Restock'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
