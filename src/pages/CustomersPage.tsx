import React, { useMemo, useState } from 'react';
import {
  Award,
  Edit2,
  Mail,
  MapPin,
  Phone,
  Repeat,
  Search,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { KpiCard } from '../components/ui/KpiCard';
import { Modal } from '../components/ui/Modal';
import { useRetail } from '../context/RetailContext';
import { Customer, CustomerFormInput } from '../types/retail';
import { computeCustomerSummaries } from '../utils/analytics';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDisplayDate,
  formatNumber,
  formatPercent,
} from '../utils/formatters';

export function CustomersPage() {
  const { customers, sales, currency, addCustomer, editCustomer, removeCustomer } = useRetail();
  const [searchQuery, setSearchQuery] = useState('');
  const [repeatOnly, setRepeatOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const summaries = useMemo(
    () => computeCustomerSummaries(customers, sales),
    [customers, sales]
  );

  const stats = useMemo(() => {
    const active = summaries.filter((c) => c.totalOrders > 0);
    const repeat = summaries.filter((c) => c.isRepeatCustomer);
    const repeatRate = active.length > 0 ? (repeat.length / active.length) * 100 : 0;
    const topCustomer = summaries[0];
    return {
      total: summaries.length,
      repeatCount: repeat.length,
      repeatRate,
      topCustomer,
    };
  }, [summaries]);

  const topChartData = useMemo(
    () =>
      summaries
        .filter((c) => c.totalSpent > 0)
        .slice(0, 6)
        .map((c) => ({
          name: c.name,
          totalSpent: c.totalSpent,
          orders: c.totalOrders,
        })),
    [summaries]
  );

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summaries.filter((c) => {
      if (repeatOnly && !c.isRepeatCustomer) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
      );
    });
  }, [summaries, searchQuery, repeatOnly]);

  const openAddModal = () => {
    setEditingCustomer(null);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setName(customer.name);
    setPhone(customer.phone);
    setEmail(customer.email);
    setAddress(customer.address);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Customer name is required.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    const payload: CustomerFormInput = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
    };

    setSubmitting(true);
    try {
      if (editingCustomer) {
        await editCustomer(editingCustomer.id, payload);
      } else {
        await addCustomer(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save customer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCustomer) return;
    setSubmitting(true);
    try {
      await removeCustomer(deletingCustomer.id);
      setDeletingCustomer(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="Registered Customers"
          value={formatNumber(stats.total)}
          subtitle="Stored profiles with contact info"
          icon={Users}
          accent="navy"
        />
        <KpiCard
          title="Repeat Customers"
          value={formatNumber(stats.repeatCount)}
          subtitle="2+ completed purchases"
          badge={`${formatPercent(stats.repeatRate, 0)} retention`}
          badgeTone="positive"
          icon={Repeat}
          accent="emerald"
        />
        <KpiCard
          title="Top Customer Spend"
          value={
            stats.topCustomer ? formatCurrency(stats.topCustomer.totalSpent, currency) : '—'
          }
          subtitle={
            stats.topCustomer
              ? `${stats.topCustomer.name} (${stats.topCustomer.totalOrders} orders)`
              : 'No orders yet'
          }
          icon={Award}
          accent="slate"
        />
      </div>

      {/* Top Customers Chart & Leaderboard */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h3 className="text-base font-bold text-slate-900">
            Top Customers by Purchase Value
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Highest-spending customers based on recorded transactions
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topChartData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={{ fontSize: 12, fill: '#1e293b' }}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                />
                <Bar
                  dataKey="totalSpent"
                  name="Total Purchases"
                  fill="#0c1e3e"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h3 className="text-base font-bold text-slate-900">Loyalty Leaderboard</h3>
          <p className="mb-4 text-xs text-slate-500">
            Repeat customers ranked by total lifetime spend
          </p>
          <div className="space-y-3">
            {summaries.slice(0, 5).map((c, idx) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      idx === 0
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0c1e3e] text-white'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-500">
                      {c.totalOrders} orders • {c.totalUnits} items
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#0c1e3e]">
                    {formatCurrency(c.totalSpent, currency)}
                  </p>
                  {c.isRepeatCustomer && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Repeat Buyer
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Directory & Purchase Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer name, phone, or email..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm outline-none focus:border-blue-900 focus:bg-white"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={repeatOnly}
                onChange={(e) => setRepeatOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0c1e3e]"
              />
              Repeat Customers Only
            </label>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0c1e3e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-950"
          >
            <UserPlus className="h-4 w-4 text-emerald-400" />
            Add Customer
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Contact Details</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Orders</th>
                <th className="px-4 py-3.5 text-right">Total Purchases</th>
                <th className="px-4 py-3.5">Last Purchase</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    No customers match your filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{c.name}</p>
                      <p className="font-mono text-xs text-slate-400">{c.id}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>{c.phone}</span>
                      </div>
                      {c.email && (
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          <span>{c.email}</span>
                        </div>
                      )}
                      {c.address && (
                        <div className="mt-0.5 flex items-center gap-1.5 text-slate-400">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{c.address}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {c.isRepeatCustomer ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <Repeat className="h-3 w-3" /> Repeat Customer
                        </span>
                      ) : c.totalOrders === 1 ? (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          One-Time Buyer
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                          New Profile
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-800">
                      {c.totalOrders}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-[#0c1e3e]">
                      {formatCurrency(c.totalSpent, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {c.lastPurchaseDate ? formatDisplayDate(c.lastPurchaseDate) : 'No orders yet'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-900"
                          title="Edit customer"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCustomer(c)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete customer"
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

      {/* Add / Edit Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCustomer ? `Edit Customer (${editingCustomer.name})` : 'Add New Customer'}
        subtitle="Save customer contact details to track repeat orders and loyalty."
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Full Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Priya Sharma"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Phone Number *
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="e.g. +1 (555) 234-8910"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. priya@example.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Address / Notes
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 82 Oakwood Avenue"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-900"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#0c1e3e] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-950 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingCustomer ? 'Update Customer' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingCustomer)}
        title="Delete Customer"
        message={
          deletingCustomer
            ? `Are you sure you want to remove "${deletingCustomer.name}" from customer records?`
            : ''
        }
        loading={submitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingCustomer(null)}
      />
    </div>
  );
}
