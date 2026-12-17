import { beforeEach, describe, expect, it } from 'vitest';
import {
  createCustomer,
  createProduct,
  createSale,
  deleteSale,
  loadRetailData,
  restockProduct,
  updateSale,
} from './dataService';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('Data Service CRUD & Inventory Stock Automation', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: createMemoryStorage(),
      configurable: true,
    });
  });

  it('seeds initial dataset on first launch', async () => {
    const data = await loadRetailData();
    expect(data.backend).toBe('local');
    expect(data.products.length).toBeGreaterThan(0);
    expect(data.customers.length).toBeGreaterThan(0);
    expect(data.sales.length).toBeGreaterThan(0);
  });

  it('automatically reduces stock on sale creation, adjusts on edit, and restores on delete', async () => {
    const initial = await loadRetailData();
    const target = initial.products.find((p) => p.id === 'PRD-101')!;
    const startingStock = target.stock;

    // Create sale of 5 units
    const created = await createSale(
      {
        productId: target.id,
        customerId: initial.customers[0].id,
        quantity: 5,
        sellingPrice: 2.5,
        purchaseCost: 1.2,
        saleDate: '2026-12-17',
      },
      initial.products,
      initial.customers,
      initial.sales
    );

    expect(created.sale.totalRevenue).toBe(12.5);
    expect(created.sale.profit).toBe(6.5);
    const afterCreateProd = created.updatedProducts.find((p) => p.id === target.id)!;
    expect(afterCreateProd.stock).toBe(startingStock - 5);

    // Edit sale to 8 units (3 additional units deducted)
    const edited = await updateSale(
      created.sale.id,
      {
        productId: target.id,
        customerId: initial.customers[0].id,
        quantity: 8,
        sellingPrice: 2.5,
        purchaseCost: 1.2,
        saleDate: '2026-12-17',
      },
      created.updatedProducts,
      initial.customers,
      created.updatedSales
    );
    expect(edited.sale.totalRevenue).toBe(20);
    const afterEditProd = edited.updatedProducts.find((p) => p.id === target.id)!;
    expect(afterEditProd.stock).toBe(startingStock - 8);

    // Delete sale (restores all 8 units)
    const deleted = await deleteSale(
      created.sale.id,
      edited.updatedProducts,
      edited.updatedSales
    );
    const afterDeleteProd = deleted.updatedProducts.find((p) => p.id === target.id)!;
    expect(afterDeleteProd.stock).toBe(startingStock);
  });

  it('rejects sale when requested quantity exceeds available stock', async () => {
    const initial = await loadRetailData();
    const outOfStock = initial.products.find((p) => p.stock === 0)!;

    await expect(
      createSale(
        {
          productId: outOfStock.id,
          customerId: null,
          quantity: 1,
          sellingPrice: outOfStock.sellingPrice,
          purchaseCost: outOfStock.purchasePrice,
          saleDate: '2026-12-17',
        },
        initial.products,
        initial.customers,
        initial.sales
      )
    ).rejects.toThrow(/Insufficient stock/i);
  });

  it('supports adding products, restocking, and adding customers', async () => {
    const initial = await loadRetailData();
    const newProd = await createProduct(
      {
        id: 'PRD-999',
        name: 'Green Tea Box',
        category: 'Beverages',
        purchasePrice: 2.0,
        sellingPrice: 3.5,
        stock: 15,
        lowStockThreshold: 5,
      },
      initial.products
    );
    expect(newProd.id).toBe('PRD-999');

    const restocked = await restockProduct(newProd.id, 10, [...initial.products, newProd]);
    expect(restocked.stock).toBe(25);

    const newCustomer = await createCustomer(
      {
        name: 'Test Buyer',
        phone: '+1 555 010 9999',
        email: 'buyer@example.com',
        address: '100 Main St',
      },
      initial.customers
    );
    expect(newCustomer.name).toBe('Test Buyer');
  });
});
