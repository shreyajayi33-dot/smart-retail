import { useState } from 'react';
import { CheckCircle2, Database, RotateCcw } from 'lucide-react';
import { useRetail } from '../../context/RetailContext';
import { Modal } from '../ui/Modal';

interface StorageInfoModalProps {
  open: boolean;
  onClose: () => void;
}

export function StorageInfoModal({ open, onClose }: StorageInfoModalProps) {
  const { backend, resetDemo, products, sales, customers } = useRetail();
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetDemo();
      onClose();
    } finally {
      setResetting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Database & Demo Configuration"
      subtitle="Persistent storage status and sample data management"
    >
      <div className="space-y-4">
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            backend === 'supabase'
              ? 'border-emerald-200 bg-emerald-50/60'
              : 'border-slate-200 bg-slate-50'
          }`}
        >
          <Database
            className={`mt-0.5 h-5 w-5 shrink-0 ${
              backend === 'supabase' ? 'text-emerald-600' : 'text-blue-950'
            }`}
          />
          <div className="text-sm">
            <p className="font-bold text-slate-900">
              Active Backend:{' '}
              {backend === 'supabase' ? 'Supabase PostgreSQL Cloud' : 'Browser Local Storage'}
            </p>
            <p className="mt-1 text-slate-600">
              {backend === 'supabase'
                ? 'Your products, customers, and sales are persisted live in Supabase.'
                : 'Running in instant prototype mode using browser storage. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment (or Vercel Project Settings) to enable Supabase Cloud sync.'}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
              <span>{products.length} Products</span>
              <span>•</span>
              <span>{sales.length} Sales</span>
              <span>•</span>
              <span>{customers.length} Customers</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Connecting Supabase for Deployment
          </h4>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600">
            <li>Create a project at supabase.com and run `supabase/schema.sql` in the SQL Editor.</li>
            <li>
              Copy your Project URL and Anon Key into `.env` locally or Vercel Environment Variables:
              <code className="mt-1 block rounded-lg bg-slate-100 p-2 font-mono text-[11px] text-slate-800">
                VITE_SUPABASE_URL=https://your-project.supabase.co
                <br />
                VITE_SUPABASE_ANON_KEY=your-anon-key
              </code>
            </li>
            <li>On first launch, Smart Retail automatically seeds sample retail data if tables are empty.</li>
          </ol>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetting ? 'Restoring...' : 'Reset to Sample Data'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#0c1e3e] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-950"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
