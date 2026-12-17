import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createCustomer,
  createProduct,
  createSale,
  deleteCustomer,
  deleteProduct,
  deleteSale,
  loadRetailData,
  resetDemoData,
  restockProduct,
  updateCustomer,
  updateProduct,
  updateSale,
} from '../services/dataService';
import {
  CurrencyCode,
  Customer,
  CustomerFormInput,
  Product,
  ProductFormInput,
  Sale,
  SaleFormInput,
  StorageBackend,
} from '../types/retail';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface RetailContextValue {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  backend: StorageBackend;
  loading: boolean;
  error: string | null;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (type: ToastMessage['type'], message: string) => void;
  reloadData: () => Promise<void>;
  resetDemo: () => Promise<void>;
  addProduct: (input: ProductFormInput) => Promise<void>;
  editProduct: (id: string, input: ProductFormInput) => Promise<void>;
  removeProduct: (id: string) => Promise<void>;
  restockItem: (id: string, addQty: number) => Promise<void>;
  addCustomer: (input: CustomerFormInput) => Promise<Customer>;
  editCustomer: (id: string, input: CustomerFormInput) => Promise<void>;
  removeCustomer: (id: string) => Promise<void>;
  addSale: (input: SaleFormInput) => Promise<void>;
  editSale: (id: string, input: SaleFormInput) => Promise<void>;
  removeSale: (id: string) => Promise<void>;
}

const RetailContext = createContext<RetailContextValue | undefined>(undefined);

const CURRENCY_KEY = 'smart_retail_currency_v1';

export function RetailProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [backend, setBackend] = useState<StorageBackend>('local');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem(CURRENCY_KEY) as CurrencyCode | null;
    return saved && ['USD', 'INR', 'EUR', 'GBP'].includes(saved) ? saved : 'USD';
  });

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    localStorage.setItem(CURRENCY_KEY, code);
  }, []);

  const reloadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadRetailData();
      setProducts(data.products);
      setCustomers(data.customers);
      setSales(data.sales);
      setBackend(data.backend);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load retail data.';
      setError(msg);
      notify('error', msg);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void reloadData();
  }, [reloadData]);

  const resetDemo = useCallback(async () => {
    setLoading(true);
    try {
      const data = await resetDemoData();
      setProducts(data.products);
      setCustomers(data.customers);
      setSales(data.sales);
      setBackend(data.backend);
      notify('success', 'Sample retail dataset restored successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reset sample data.';
      notify('error', msg);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const addProduct = useCallback(
    async (input: ProductFormInput) => {
      const created = await createProduct(input, products);
      setProducts((prev) => [...prev, created]);
      notify('success', `Product "${created.name}" added to catalog.`);
    },
    [products, notify]
  );

  const editProduct = useCallback(
    async (id: string, input: ProductFormInput) => {
      const updated = await updateProduct(id, input, products);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      notify('success', `Product "${updated.name}" updated.`);
    },
    [products, notify]
  );

  const removeProduct = useCallback(
    async (id: string) => {
      const target = products.find((p) => p.id === id);
      await deleteProduct(id, products);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify('info', `Product "${target?.name ?? id}" deleted.`);
    },
    [products, notify]
  );

  const restockItem = useCallback(
    async (id: string, addQty: number) => {
      const updated = await restockProduct(id, addQty, products);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      notify('success', `Restocked "${updated.name}" (+${addQty} units). New stock: ${updated.stock}.`);
    },
    [products, notify]
  );

  const addCustomer = useCallback(
    async (input: CustomerFormInput) => {
      const created = await createCustomer(input, customers);
      setCustomers((prev) => [...prev, created]);
      notify('success', `Customer "${created.name}" added.`);
      return created;
    },
    [customers, notify]
  );

  const editCustomer = useCallback(
    async (id: string, input: CustomerFormInput) => {
      const updated = await updateCustomer(id, input, customers);
      setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
      notify('success', `Customer "${updated.name}" updated.`);
    },
    [customers, notify]
  );

  const removeCustomer = useCallback(
    async (id: string) => {
      const target = customers.find((c) => c.id === id);
      await deleteCustomer(id, customers);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      notify('info', `Customer "${target?.name ?? id}" removed.`);
    },
    [customers, notify]
  );

  const addSale = useCallback(
    async (input: SaleFormInput) => {
      const res = await createSale(input, products, customers, sales);
      setProducts(res.updatedProducts);
      setSales(res.updatedSales);
      notify(
        'success',
        `Sale recorded for "${res.sale.productName}" (${res.sale.quantity} units). Stock updated automatically.`
      );
    },
    [products, customers, sales, notify]
  );

  const editSale = useCallback(
    async (id: string, input: SaleFormInput) => {
      const res = await updateSale(id, input, products, customers, sales);
      setProducts(res.updatedProducts);
      setSales(res.updatedSales);
      notify('success', `Sale ${id} updated and inventory adjusted.`);
    },
    [products, customers, sales, notify]
  );

  const removeSale = useCallback(
    async (id: string) => {
      const res = await deleteSale(id, products, sales);
      setProducts(res.updatedProducts);
      setSales(res.updatedSales);
      notify('info', `Sale ${id} deleted and stock restored.`);
    },
    [products, sales, notify]
  );

  return (
    <RetailContext.Provider
      value={{
        products,
        customers,
        sales,
        backend,
        loading,
        error,
        currency,
        setCurrency,
        toasts,
        dismissToast,
        notify,
        reloadData,
        resetDemo,
        addProduct,
        editProduct,
        removeProduct,
        restockItem,
        addCustomer,
        editCustomer,
        removeCustomer,
        addSale,
        editSale,
        removeSale,
      }}
    >
      {children}
    </RetailContext.Provider>
  );
}

export function useRetail(): RetailContextValue {
  const ctx = useContext(RetailContext);
  if (!ctx) throw new Error('useRetail must be used within a RetailProvider');
  return ctx;
}
