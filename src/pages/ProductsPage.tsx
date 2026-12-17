import React, { useMemo, useState } from 'react';
import { AlertTriangle, Edit2, PackagePlus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Modal } from '../components/ui/Modal';
import { StockBadge } from '../components/ui/StockBadge';
import { useRetail } from '../context/RetailContext';
import { PRODUCT_CATEGORIES } from '../data/sampleData';
import { Product, ProductFormInput } from '../types/retail';
import {
  getProductMarginPercent,
  getProductProfitUnit,
  getStockStatus,
} from '../utils/analytics';
import { formatCurrency, formatPercent } from '../utils/formatters';

export function ProductsPage() {
  const { products, currency, addProduct, editProduct, removeProduct } = useRetail();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [formId, setFormId] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<string>(PRODUCT_CATEGORIES[0]);
  const [formPurchasePrice, setFormPurchasePrice] = useState('0');
  const [formSellingPrice, setFormSellingPrice] = useState('0');
  const [formStock, setFormStock] = useState('0');
  const [formThreshold, setFormThreshold] = useState('10');
  const [formError, setFormError] = useState<string | null>(null);

  const categories = useMemo(() => {
    const all = new Set<string>([...PRODUCT_CATEGORIES, ...products.map((p) => p.category)]);
    return Array.from(all).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter]);

  const lowStockWarnings = useMemo(
    () => products.filter((p) => getStockStatus(p) !== 'in_stock'),
    [products]
  );

  const openAddModal = () => {
    const nextNum = 101 + products.length;
    setEditingProduct(null);
    setFormId(`PRD-${nextNum}`);
    setFormName('');
    setFormCategory(PRODUCT_CATEGORIES[0]);
    setFormPurchasePrice('');
    setFormSellingPrice('');
    setFormStock('20');
    setFormThreshold('10');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormId(product.id);
    setFormName(product.name);
    setFormCategory(product.category);
    setFormPurchasePrice(String(product.purchasePrice));
    setFormSellingPrice(String(product.sellingPrice));
    setFormStock(String(product.stock));
    setFormThreshold(String(product.lowStockThreshold));
    setFormError(null);
    setModalOpen(true);
  };

  const unitProfitPreview = (Number(formSellingPrice) || 0) - (Number(formPurchasePrice) || 0);
  const marginPreview =
    (Number(formSellingPrice) || 0) > 0
      ? (unitProfitPreview / (Number(formSellingPrice) || 1)) * 100
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const purchase = Number(formPurchasePrice);
    const selling = Number(formSellingPrice);
    const stock = Number(formStock);
    const threshold = Number(formThreshold);

    if (!formId.trim()) {
      setFormError('Product ID is required.');
      return;
    }
    if (!formName.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!Number.isFinite(purchase) || purchase < 0) {
      setFormError('Purchase price must be 0 or greater.');
      return;
    }
    if (!Number.isFinite(selling) || selling < 0) {
      setFormError('Selling price must be 0 or greater.');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('Available stock must be a whole number of 0 or greater.');
      return;
    }
    if (!Number.isInteger(threshold) || threshold < 0) {
      setFormError('Low stock threshold must be a whole number of 0 or greater.');
      return;
    }

    const payload: ProductFormInput = {
      id: formId.trim().toUpperCase(),
      name: formName.trim(),
      category: formCategory.trim(),
      purchasePrice: purchase,
      sellingPrice: selling,
      stock,
      lowStockThreshold: threshold,
    };

    setSubmitting(true);
    try {
      if (editingProduct) {
        await editProduct(editingProduct.id, payload);
      } else {
        await addProduct(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setSubmitting(true);
    try {
      await removeProduct(deletingProduct.id);
      setDeletingProduct(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Low Stock Warning Banner */}
      {lowStockWarnings.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-amber-900">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
            <p className="text-sm font-medium">
              <span className="font-bold">{lowStockWarnings.length} product(s)</span> are running
              low or out of stock:{' '}
              <span className="font-semibold">
                {lowStockWarnings
                  .slice(0, 3)
                  .map((p) => `${p.name} (${p.stock})`)
                  .join(', ')}
                {lowStockWarnings.length > 3 ? ` +${lowStockWarnings.length - 3} more` : ''}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Search & Add Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Product ID, name, or category..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none focus:border-blue-900 focus:bg-white"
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

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0c1e3e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950"
        >
          <PackagePlus className="h-4 w-4 text-emerald-400" />
          Add Product
        </button>
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Product ID</th>
                <th className="px-4 py-3.5">Product Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Purchase Price</th>
                <th className="px-4 py-3.5 text-right">Selling Price</th>
                <th className="px-4 py-3.5 text-right">Profit / Unit</th>
                <th className="px-4 py-3.5">Stock Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No products found matching your filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const unitProfit = getProductProfitUnit(product);
                  const margin = getProductMarginPercent(product);
                  const status = getStockStatus(product);

                  return (
                    <tr key={product.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-700">
                        {product.id}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {product.name}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-600">
                        {formatCurrency(product.purchasePrice, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                        {formatCurrency(product.sellingPrice, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`font-bold ${
                            unitProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {formatCurrency(unitProfit, currency)}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">
                          ({formatPercent(margin)})
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StockBadge status={status} stock={product.stock} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-900"
                            title="Edit product"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? `Edit Product (${editingProduct.id})` : 'Add New Product'}
        subtitle="Profit per unit and margin are automatically calculated."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Product ID *
              </label>
              <input
                type="text"
                value={formId}
                onChange={(e) => setFormId(e.target.value)}
                disabled={Boolean(editingProduct)}
                required
                placeholder="e.g. PRD-117"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-blue-900 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Category *
              </label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Product Name *
            </label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
              placeholder="e.g. Classic Butter Biscuits"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Purchase Price *
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={formPurchasePrice}
                onChange={(e) => setFormPurchasePrice(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Selling Price *
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={formSellingPrice}
                onChange={(e) => setFormSellingPrice(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Available Stock *
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={formStock}
                onChange={(e) => setFormStock(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Low Stock Alert Threshold
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={formThreshold}
                onChange={(e) => setFormThreshold(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Profit Per Unit
              </p>
              <p
                className={`mt-0.5 text-lg font-bold ${
                  unitProfitPreview >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {formatCurrency(unitProfitPreview, currency)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Profit Margin
              </p>
              <p className="mt-0.5 text-lg font-bold text-[#0c1e3e]">
                {formatPercent(marginPreview)}
              </p>
            </div>
          </div>

          {unitProfitPreview < 0 && (
            <p className="text-xs font-semibold text-amber-700">
              Warning: Selling price is lower than purchase price (negative margin).
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#0c1e3e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Delete Product"
        message={
          deletingProduct
            ? `Are you sure you want to remove "${deletingProduct.name}" (${deletingProduct.id}) from the product catalog? Existing historical sales records will remain intact.`
            : ''
        }
        loading={submitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingProduct(null)}
      />
    </div>
  );
}
