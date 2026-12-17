import {
  CurrencyCode,
  Customer,
  CustomerSummary,
  Product,
  RestockRecommendation,
  Sale,
  SmartInsight,
  StockStatus,
} from '../types/retail';
import { formatCurrency, formatMonthLabel, formatPercent, toISODate } from './formatters';

export function getStockStatus(product: Pick<Product, 'stock' | 'lowStockThreshold'>): StockStatus {
  if (product.stock <= 0) return 'out_of_stock';
  if (product.stock <= product.lowStockThreshold) return 'low_stock';
  return 'in_stock';
}

export function getProductProfitUnit(product: Pick<Product, 'sellingPrice' | 'purchasePrice'>): number {
  return Number((product.sellingPrice - product.purchasePrice).toFixed(2));
}

export function getProductMarginPercent(product: Pick<Product, 'sellingPrice' | 'purchasePrice'>): number {
  if (product.sellingPrice <= 0) return 0;
  return ((product.sellingPrice - product.purchasePrice) / product.sellingPrice) * 100;
}

export interface SalesKPIs {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
  totalOrders: number;
  productsSold: number;
  avgOrderValue: number;
}

export function computeSalesKPIs(sales: Sale[]): SalesKPIs {
  let totalRevenue = 0;
  let totalCost = 0;
  let totalProfit = 0;
  let productsSold = 0;

  for (const sale of sales) {
    totalRevenue += sale.totalRevenue;
    totalCost += sale.purchaseCost * sale.quantity;
    totalProfit += sale.profit;
    productsSold += sale.quantity;
  }

  const totalOrders = sales.length;
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return {
    totalRevenue: Number(totalRevenue.toFixed(2)),
    totalCost: Number(totalCost.toFixed(2)),
    totalProfit: Number(totalProfit.toFixed(2)),
    profitMargin,
    totalOrders,
    productsSold,
    avgOrderValue: Number(avgOrderValue.toFixed(2)),
  };
}

export interface MonthlyMetric {
  monthKey: string; // YYYY-MM
  label: string;
  revenue: number;
  expenses: number;
  profit: number;
  orders: number;
  units: number;
}

export function computeMonthlyMetrics(sales: Sale[]): MonthlyMetric[] {
  const map = new Map<string, MonthlyMetric>();

  for (const sale of sales) {
    const monthKey = sale.saleDate.slice(0, 7);
    if (!monthKey) continue;
    const existing = map.get(monthKey) ?? {
      monthKey,
      label: formatMonthLabel(monthKey),
      revenue: 0,
      expenses: 0,
      profit: 0,
      orders: 0,
      units: 0,
    };
    existing.revenue += sale.totalRevenue;
    existing.expenses += sale.purchaseCost * sale.quantity;
    existing.profit += sale.profit;
    existing.orders += 1;
    existing.units += sale.quantity;
    map.set(monthKey, existing);
  }

  return Array.from(map.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .map((m) => ({
      ...m,
      revenue: Number(m.revenue.toFixed(2)),
      expenses: Number(m.expenses.toFixed(2)),
      profit: Number(m.profit.toFixed(2)),
    }));
}

export interface DailyMetric {
  date: string;
  label: string;
  revenue: number;
  profit: number;
  expenses: number;
  orders: number;
  units: number;
}

export function computeDailyMetrics(sales: Sale[], limitDays = 14): DailyMetric[] {
  const map = new Map<string, DailyMetric>();

  for (const sale of sales) {
    const date = sale.saleDate;
    if (!date) continue;
    const [, m, d] = date.split('-');
    const existing = map.get(date) ?? {
      date,
      label: `${m}/${d}`,
      revenue: 0,
      profit: 0,
      expenses: 0,
      orders: 0,
      units: 0,
    };
    existing.revenue += sale.totalRevenue;
    existing.profit += sale.profit;
    existing.expenses += sale.purchaseCost * sale.quantity;
    existing.orders += 1;
    existing.units += sale.quantity;
    map.set(date, existing);
  }

  const sorted = Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  const sliced = limitDays > 0 ? sorted.slice(-limitDays) : sorted;

  return sliced.map((d) => ({
    ...d,
    revenue: Number(d.revenue.toFixed(2)),
    profit: Number(d.profit.toFixed(2)),
    expenses: Number(d.expenses.toFixed(2)),
  }));
}

export interface WeeklyMetric {
  weekKey: string;
  label: string;
  revenue: number;
  profit: number;
  expenses: number;
  orders: number;
}

function getWeekStartISO(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const dayOfWeek = date.getDay(); // 0 Sun .. 6 Sat
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday start
  date.setDate(date.getDate() + diff);
  return toISODate(date);
}

export function computeWeeklyMetrics(sales: Sale[]): WeeklyMetric[] {
  const map = new Map<string, WeeklyMetric>();

  for (const sale of sales) {
    if (!sale.saleDate) continue;
    const weekStart = getWeekStartISO(sale.saleDate);
    const [, m, d] = weekStart.split('-');
    const existing = map.get(weekStart) ?? {
      weekKey: weekStart,
      label: `Wk ${m}/${d}`,
      revenue: 0,
      profit: 0,
      expenses: 0,
      orders: 0,
    };
    existing.revenue += sale.totalRevenue;
    existing.profit += sale.profit;
    existing.expenses += sale.purchaseCost * sale.quantity;
    existing.orders += 1;
    map.set(weekStart, existing);
  }

  return Array.from(map.values())
    .sort((a, b) => a.weekKey.localeCompare(b.weekKey))
    .slice(-10)
    .map((w) => ({
      ...w,
      revenue: Number(w.revenue.toFixed(2)),
      profit: Number(w.profit.toFixed(2)),
      expenses: Number(w.expenses.toFixed(2)),
    }));
}

export interface ProductPerformance {
  productId: string;
  productName: string;
  category: string;
  unitsSold: number;
  revenue: number;
  profit: number;
  orders: number;
}

export function computeProductPerformance(
  sales: Sale[],
  products: Product[],
  includeZeroSaleProducts = true
): ProductPerformance[] {
  const map = new Map<string, ProductPerformance>();

  if (includeZeroSaleProducts) {
    for (const product of products) {
      map.set(product.id, {
        productId: product.id,
        productName: product.name,
        category: product.category,
        unitsSold: 0,
        revenue: 0,
        profit: 0,
        orders: 0,
      });
    }
  }

  for (const sale of sales) {
    const key = sale.productId ?? sale.productName;
    const existing = map.get(key) ?? {
      productId: key,
      productName: sale.productName,
      category: sale.category,
      unitsSold: 0,
      revenue: 0,
      profit: 0,
      orders: 0,
    };
    existing.unitsSold += sale.quantity;
    existing.revenue += sale.totalRevenue;
    existing.profit += sale.profit;
    existing.orders += 1;
    map.set(key, existing);
  }

  return Array.from(map.values())
    .map((p) => ({
      ...p,
      revenue: Number(p.revenue.toFixed(2)),
      profit: Number(p.profit.toFixed(2)),
    }))
    .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue);
}

export interface CategoryPerformance {
  category: string;
  revenue: number;
  cost: number;
  profit: number;
  marginPercent: number;
  unitsSold: number;
  orders: number;
  sharePercent: number;
}

export function computeCategoryPerformance(sales: Sale[]): CategoryPerformance[] {
  const map = new Map<string, Omit<CategoryPerformance, 'marginPercent' | 'sharePercent'>>();
  let grandTotalRevenue = 0;

  for (const sale of sales) {
    grandTotalRevenue += sale.totalRevenue;
    const existing = map.get(sale.category) ?? {
      category: sale.category,
      revenue: 0,
      cost: 0,
      profit: 0,
      unitsSold: 0,
      orders: 0,
    };
    existing.revenue += sale.totalRevenue;
    existing.cost += sale.purchaseCost * sale.quantity;
    existing.profit += sale.profit;
    existing.unitsSold += sale.quantity;
    existing.orders += 1;
    map.set(sale.category, existing);
  }

  return Array.from(map.values())
    .map((c) => ({
      ...c,
      revenue: Number(c.revenue.toFixed(2)),
      cost: Number(c.cost.toFixed(2)),
      profit: Number(c.profit.toFixed(2)),
      marginPercent: c.revenue > 0 ? (c.profit / c.revenue) * 100 : 0,
      sharePercent: grandTotalRevenue > 0 ? (c.revenue / grandTotalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function computeCustomerSummaries(customers: Customer[], sales: Sale[]): CustomerSummary[] {
  const agg = new Map<
    string,
    { totalOrders: number; totalUnits: number; totalSpent: number; lastPurchaseDate: string | null }
  >();

  for (const sale of sales) {
    if (!sale.customerId) continue;
    const entry = agg.get(sale.customerId) ?? {
      totalOrders: 0,
      totalUnits: 0,
      totalSpent: 0,
      lastPurchaseDate: null,
    };
    entry.totalOrders += 1;
    entry.totalUnits += sale.quantity;
    entry.totalSpent += sale.totalRevenue;
    if (!entry.lastPurchaseDate || sale.saleDate > entry.lastPurchaseDate) {
      entry.lastPurchaseDate = sale.saleDate;
    }
    agg.set(sale.customerId, entry);
  }

  return customers
    .map((customer) => {
      const stats = agg.get(customer.id);
      const totalOrders = stats?.totalOrders ?? 0;
      const totalSpent = Number((stats?.totalSpent ?? 0).toFixed(2));
      return {
        ...customer,
        totalOrders,
        totalUnits: stats?.totalUnits ?? 0,
        totalSpent,
        averageOrderValue: totalOrders > 0 ? Number((totalSpent / totalOrders).toFixed(2)) : 0,
        lastPurchaseDate: stats?.lastPurchaseDate ?? null,
        isRepeatCustomer: totalOrders >= 2,
      };
    })
    .sort((a, b) => b.totalSpent - a.totalSpent || b.totalOrders - a.totalOrders);
}

export function computeRestockRecommendations(
  products: Product[],
  sales: Sale[],
  referenceDate = new Date()
): RestockRecommendation[] {
  const cutoff = new Date(referenceDate);
  cutoff.setDate(cutoff.getDate() - 30);
  const cutoffISO = toISODate(cutoff);

  const soldLast30 = new Map<string, number>();
  for (const sale of sales) {
    if (!sale.productId || sale.saleDate < cutoffISO) continue;
    soldLast30.set(sale.productId, (soldLast30.get(sale.productId) ?? 0) + sale.quantity);
  }

  return products
    .map((product) => {
      const status = getStockStatus(product);
      const unitsSoldLast30Days = soldLast30.get(product.id) ?? 0;
      const avgDailyVelocity = unitsSoldLast30Days / 30;
      const estimatedDaysLeft =
        avgDailyVelocity > 0 ? Math.floor(product.stock / avgDailyVelocity) : null;

      // Target 21 days of buffer or at least 2x lowStockThreshold
      const targetStock = Math.max(
        product.lowStockThreshold * 2,
        Math.ceil(avgDailyVelocity * 21)
      );
      const needed = Math.max(0, targetStock - product.stock);
      const recommendedRestockQty =
        status === 'in_stock' && (estimatedDaysLeft === null || estimatedDaysLeft > 14)
          ? 0
          : Math.max(needed, status !== 'in_stock' ? Math.max(10, product.lowStockThreshold) : 0);

      return {
        product,
        status,
        unitsSoldLast30Days,
        avgDailyVelocity: Number(avgDailyVelocity.toFixed(2)),
        estimatedDaysLeft,
        recommendedRestockQty,
        estimatedRestockCost: Number((recommendedRestockQty * product.purchasePrice).toFixed(2)),
      };
    })
    .filter((r) => r.status !== 'in_stock' || r.recommendedRestockQty > 0)
    .sort((a, b) => {
      const rank = { out_of_stock: 0, low_stock: 1, in_stock: 2 };
      return rank[a.status] - rank[b.status] || a.product.stock - b.product.stock;
    });
}

export function generateSmartInsights(
  products: Product[],
  sales: Sale[],
  customers: Customer[],
  currency: CurrencyCode = 'USD',
  referenceDate = new Date()
): SmartInsight[] {
  const insights: SmartInsight[] = [];
  const currentMonthKey = toISODate(referenceDate).slice(0, 7);
  const prevMonthDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - 1, 1);
  const prevMonthKey = toISODate(prevMonthDate).slice(0, 7);

  const thisMonthSales = sales.filter((s) => s.saleDate.startsWith(currentMonthKey));
  const lastMonthSales = sales.filter((s) => s.saleDate.startsWith(prevMonthKey));

  // 1. Best-selling product this month
  const thisMonthProducts = computeProductPerformance(thisMonthSales, products, false);
  if (thisMonthProducts.length > 0) {
    const top = thisMonthProducts[0];
    insights.push({
      id: 'insight-top-product',
      type: 'positive',
      category: 'sales',
      title: 'Best-Selling Product This Month',
      message: `${top.productName} is your best-selling product this month with ${top.unitsSold} units sold (${formatCurrency(top.revenue, currency)} revenue).`,
      metric: `${top.unitsSold} units`,
    });
  } else if (sales.length > 0) {
    const allTop = computeProductPerformance(sales, products, false)[0];
    if (allTop) {
      insights.push({
        id: 'insight-top-product-all',
        type: 'info',
        category: 'sales',
        title: 'Overall Top Product',
        message: `${allTop.productName} leads overall sales with ${allTop.unitsSold} units sold.`,
        metric: `${allTop.unitsSold} units`,
      });
    }
  }

  // 2. Month-over-month sales growth
  const thisMonthRev = thisMonthSales.reduce((acc, s) => acc + s.totalRevenue, 0);
  const lastMonthRev = lastMonthSales.reduce((acc, s) => acc + s.totalRevenue, 0);
  if (lastMonthRev > 0) {
    const pctChange = ((thisMonthRev - lastMonthRev) / lastMonthRev) * 100;
    const isUp = pctChange >= 0;
    insights.push({
      id: 'insight-mom-growth',
      type: isUp ? 'positive' : 'warning',
      category: 'sales',
      title: 'Monthly Sales Trend',
      message: `Sales ${isUp ? 'increased' : 'decreased'} by ${Math.abs(pctChange).toFixed(1)}% compared to last month (${formatCurrency(thisMonthRev, currency)} vs ${formatCurrency(lastMonthRev, currency)}).`,
      metric: `${isUp ? '+' : '-'}${Math.abs(pctChange).toFixed(1)}%`,
    });
  }

  // 3. Low stock & out-of-stock alerts
  const outOfStock = products.filter((p) => getStockStatus(p) === 'out_of_stock');
  const lowStock = products.filter((p) => getStockStatus(p) === 'low_stock');

  if (outOfStock.length > 0) {
    const names = outOfStock.slice(0, 2).map((p) => p.name).join(', ');
    insights.push({
      id: 'insight-out-of-stock',
      type: 'critical',
      category: 'inventory',
      title: 'Out-of-Stock Alert',
      message: `${outOfStock.length} product${outOfStock.length > 1 ? 's are' : ' is'} completely out of stock (${names}${outOfStock.length > 2 ? ', ...' : ''}). Restock soon to prevent lost sales.`,
      metric: `${outOfStock.length} items`,
    });
  }

  if (lowStock.length > 0) {
    const lowest = [...lowStock].sort((a, b) => a.stock - b.stock)[0];
    insights.push({
      id: 'insight-low-stock',
      type: 'warning',
      category: 'inventory',
      title: 'Low Inventory Warning',
      message: `${lowest.name} stock is running low (${lowest.stock} units remaining, threshold ${lowest.lowStockThreshold}).${lowStock.length > 1 ? ` ${lowStock.length - 1} other item(s) also need attention.` : ''}`,
      metric: `${lowest.stock} left`,
    });
  }

  // 4. Highest profit margin category
  const categoryStats = computeCategoryPerformance(sales);
  if (categoryStats.length > 0) {
    const bestMarginCat = [...categoryStats].sort((a, b) => b.marginPercent - a.marginPercent)[0];
    insights.push({
      id: 'insight-best-margin-cat',
      type: 'info',
      category: 'profit',
      title: 'Highest Profit Margin Category',
      message: `Profit margins are highest in the ${bestMarginCat.category} category at ${formatPercent(bestMarginCat.marginPercent)} (${formatCurrency(bestMarginCat.profit, currency)} total profit).`,
      metric: formatPercent(bestMarginCat.marginPercent),
    });
  }

  // 5. Repeat customer insight
  const customerSummaries = computeCustomerSummaries(customers, sales);
  const activeCustomers = customerSummaries.filter((c) => c.totalOrders > 0);
  const repeatCustomers = activeCustomers.filter((c) => c.isRepeatCustomer);
  if (activeCustomers.length > 0) {
    const repeatPct = (repeatCustomers.length / activeCustomers.length) * 100;
    const topCustomer = customerSummaries[0];
    insights.push({
      id: 'insight-customers',
      type: 'positive',
      category: 'customers',
      title: 'Customer Retention & Loyalty',
      message: `${formatPercent(repeatPct, 0)} of active customers are repeat buyers (${repeatCustomers.length}/${activeCustomers.length}). Top buyer ${topCustomer.name} has spent ${formatCurrency(topCustomer.totalSpent, currency)}.`,
      metric: `${repeatCustomers.length} repeat`,
    });
  }

  // 6. Slowest-moving / zero-sale products
  const allProdPerf = computeProductPerformance(sales, products, true);
  const slowMovers = allProdPerf.filter((p) => p.unitsSold === 0);
  if (slowMovers.length > 0) {
    insights.push({
      id: 'insight-slow-movers',
      type: 'info',
      category: 'inventory',
      title: 'Slow-Moving Inventory',
      message: `${slowMovers.length} catalog item${slowMovers.length > 1 ? 's have' : ' has'} recorded zero sales (${slowMovers[0].productName}). Consider a bundle or discount promotion.`,
      metric: `${slowMovers.length} idle`,
    });
  }

  return insights;
}
