import { describe, expect, it } from 'vitest';
import {
  createSampleCustomers,
  createSampleProducts,
  createSampleSales,
} from '../data/sampleData';
import {
  computeCategoryPerformance,
  computeCustomerSummaries,
  computeMonthlyMetrics,
  computeProductPerformance,
  computeRestockRecommendations,
  computeSalesKPIs,
  generateSmartInsights,
  getStockStatus,
} from './analytics';

describe('Retail Analytics & Smart Insights', () => {
  const refDate = new Date('2026-12-17T10:00:00Z');
  const products = createSampleProducts(refDate);
  const customers = createSampleCustomers(refDate);
  const sales = createSampleSales(products, customers, refDate);

  it('populates realistic sample products, customers, and 4 months of sales', () => {
    expect(products.length).toBeGreaterThanOrEqual(16);
    expect(customers.length).toBeGreaterThanOrEqual(8);
    expect(sales.length).toBeGreaterThanOrEqual(40);

    const monthly = computeMonthlyMetrics(sales);
    expect(monthly.length).toBe(4);
  });

  it('computes accurate KPI totals and profit margins', () => {
    const kpis = computeSalesKPIs(sales);
    expect(kpis.totalRevenue).toBeGreaterThan(0);
    expect(kpis.totalProfit).toBeGreaterThan(0);
    expect(kpis.totalRevenue).toBeGreaterThan(kpis.totalProfit);
    expect(kpis.totalOrders).toBe(sales.length);
    expect(kpis.productsSold).toBeGreaterThan(0);
    expect(kpis.profitMargin).toBeGreaterThan(20);
  });

  it('identifies low-stock and out-of-stock products accurately', () => {
    const cookingOil = products.find((p) => p.id === 'PRD-107');
    const oliveOil = products.find((p) => p.id === 'PRD-108');
    const biscuits = products.find((p) => p.id === 'PRD-101');

    expect(cookingOil).toBeDefined();
    expect(getStockStatus(cookingOil!)).toBe('low_stock');
    expect(getStockStatus(oliveOil!)).toBe('out_of_stock');
    expect(getStockStatus(biscuits!)).toBe('in_stock');
  });

  it('generates dynamic smart insights reflecting real data', () => {
    const insights = generateSmartInsights(products, sales, customers, 'USD', refDate);
    expect(insights.length).toBeGreaterThanOrEqual(5);

    const topProductInsight = insights.find((i) => i.id === 'insight-top-product');
    expect(topProductInsight?.message).toContain('Classic Butter Biscuits');

    const momInsight = insights.find((i) => i.id === 'insight-mom-growth');
    expect(momInsight?.message).toContain('increased');

    const lowStockInsight = insights.find((i) => i.id === 'insight-low-stock');
    expect(lowStockInsight?.message).toContain('running low');

    const marginInsight = insights.find((i) => i.id === 'insight-best-margin-cat');
    expect(marginInsight?.message).toContain('Beverages');
  });

  it('computes customer summaries and flags repeat customers', () => {
    const summaries = computeCustomerSummaries(customers, sales);
    const repeatBuyers = summaries.filter((c) => c.isRepeatCustomer);
    expect(repeatBuyers.length).toBeGreaterThanOrEqual(4);
    expect(summaries[0].totalSpent).toBeGreaterThan(0);
  });

  it('computes category performance and restock recommendations', () => {
    const cats = computeCategoryPerformance(sales);
    expect(cats.length).toBe(6);

    const recs = computeRestockRecommendations(products, sales, refDate);
    expect(recs.some((r) => r.product.id === 'PRD-107' && r.recommendedRestockQty > 0)).toBe(true);
    expect(recs.some((r) => r.status === 'out_of_stock')).toBe(true);

    const prodPerf = computeProductPerformance(sales, products, true);
    expect(prodPerf.length).toBe(products.length);
  });
});
