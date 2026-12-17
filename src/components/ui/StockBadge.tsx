import { StockStatus } from '../../types/retail';

interface StockBadgeProps {
  status: StockStatus;
  stock?: number;
}

export function StockBadge({ status, stock }: StockBadgeProps) {
  if (status === 'out_of_stock') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        Out of Stock{typeof stock === 'number' ? ` (${stock})` : ''}
      </span>
    );
  }
  if (status === 'low_stock') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        Low Stock{typeof stock === 'number' ? ` (${stock})` : ''}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      In Stock{typeof stock === 'number' ? ` (${stock})` : ''}
    </span>
  );
}
