import React, { useEffect, useMemo, useState } from 'react';
import { useRetail } from '../../context/RetailContext';
import { Sale, SaleFormInput } from '../../types/retail';
import { formatCurrency, toISODate } from '../../utils/formatters';
import { Modal } from '../ui/Modal';

interface SaleFormModalProps {
  open: boolean;
  editingSale: Sale | null;
  onClose: () => void;
}

export function SaleFormModal({ open, editingSale, onClose }: SaleFormModalProps) {
  const { products, customers, currency, addSale, editSale } = useRetail();

  const [productId, setProductId] = useState('');
  const [customerId, setCustomerId] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('1');
  const [sellingPrice, setSellingPrice] = useState<string>('0');
  const [purchaseCost, setPurchaseCost] = useState<string>('0');
  const [saleDate, setSaleDate] = useState<string>(toISODate(new Date()));
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? null,
    [products, productId]
  );

  // Maximum quantity allowed taking into account editing the same product
  const maxAllowedStock = useMemo(() => {
    if (!selectedProduct) return 0;
    if (editingSale && editingSale.productId === selectedProduct.id) {
      return selectedProduct.stock + editingSale.quantity;
    }
    return selectedProduct.stock;
  }, [selectedProduct, editingSale]);

  useEffect(() => {
    if (!open) return;
    setFormError(null);

    if (editingSale) {
      const matched = products.find((p) => p.id === editingSale.productId) ?? products[0];
      setProductId(matched ? matched.id : '');
      setCustomerId(editingSale.customerId ?? '');
      setQuantity(String(editingSale.quantity));
      setSellingPrice(String(editingSale.sellingPrice));
      setPurchaseCost(String(editingSale.purchaseCost));
      setSaleDate(editingSale.saleDate);
    } else {
      const firstAvailable = products.find((p) => p.stock > 0) ?? products[0];
      setProductId(firstAvailable ? firstAvailable.id : '');
      setCustomerId('');
      setQuantity('1');
      setSellingPrice(firstAvailable ? String(firstAvailable.sellingPrice) : '0');
      setPurchaseCost(firstAvailable ? String(firstAvailable.purchasePrice) : '0');
      setSaleDate(toISODate(new Date()));
    }
  }, [open, editingSale, products]);

  const handleProductChange = (newId: string) => {
    setProductId(newId);
    const prod = products.find((p) => p.id === newId);
    if (prod) {
      setSellingPrice(String(prod.sellingPrice));
      setPurchaseCost(String(prod.purchasePrice));
    }
  };

  const qtyNum = Number(quantity) || 0;
  const sellNum = Number(sellingPrice) || 0;
  const costNum = Number(purchaseCost) || 0;
  const computedRevenue = qtyNum * sellNum;
  const computedProfit = qtyNum * (sellNum - costNum);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!productId || !selectedProduct) {
      setFormError('Please select a product.');
      return;
    }
    if (!Number.isInteger(qtyNum) || qtyNum <= 0) {
      setFormError('Quantity sold must be a whole number of at least 1.');
      return;
    }
    if (qtyNum > maxAllowedStock) {
      setFormError(
        `Insufficient stock. Maximum available for "${selectedProduct.name}" is ${maxAllowedStock} units.`
      );
      return;
    }
    if (sellNum < 0 || costNum < 0) {
      setFormError('Selling price and purchase cost cannot be negative.');
      return;
    }
    if (!saleDate) {
      setFormError('Please select a valid date of sale.');
      return;
    }

    const payload: SaleFormInput = {
      productId,
      customerId: customerId || null,
      quantity: qtyNum,
      sellingPrice: sellNum,
      purchaseCost: costNum,
      saleDate,
    };

    setSubmitting(true);
    try {
      if (editingSale) {
        await editSale(editingSale.id, payload);
      } else {
        await addSale(payload);
      }
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save sale.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingSale ? `Edit Sale (${editingSale.id})` : 'Record New Sale'}
      subtitle="Revenue, profit, and product stock are calculated and updated automatically."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
            {formError}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Product *
          </label>
          <select
            value={productId}
            onChange={(e) => handleProductChange(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
          >
            <option value="">Select a product...</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — Stock: {p.stock} ({formatCurrency(p.sellingPrice, currency)})
              </option>
            ))}
          </select>
          {selectedProduct && (
            <p className="mt-1 text-xs text-slate-500">
              Category: <span className="font-medium text-slate-700">{selectedProduct.category}</span>{' '}
              • Available for this order:{' '}
              <span
                className={`font-semibold ${
                  maxAllowedStock <= 0 ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {maxAllowedStock} units
              </span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Customer (Optional)
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
            >
              <option value="">Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Date of Sale *
            </label>
            <input
              type="date"
              value={saleDate}
              onChange={(e) => setSaleDate(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Quantity Sold *
            </label>
            <input
              type="number"
              min={1}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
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
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Purchase Cost *
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={purchaseCost}
              onChange={(e) => setPurchaseCost(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-900"
            />
          </div>
        </div>

        {/* Live Automatic Calculation Preview */}
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Revenue
            </p>
            <p className="mt-0.5 text-xl font-bold text-[#0c1e3e]">
              {formatCurrency(computedRevenue, currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Calculated Profit
            </p>
            <p
              className={`mt-0.5 text-xl font-bold ${
                computedProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {formatCurrency(computedProfit, currency)}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || products.length === 0}
            className="rounded-xl bg-[#0c1e3e] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : editingSale ? 'Update Sale' : 'Save Sale'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
