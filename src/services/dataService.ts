import {
  createSampleCustomers,
  createSampleProducts,
  createSampleSales,
} from '../data/sampleData';
import {
  Customer,
  CustomerFormInput,
  Product,
  ProductFormInput,
  Sale,
  SaleFormInput,
  StorageBackend,
} from '../types/retail';
import { generateId } from '../utils/formatters';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const STORAGE_KEYS = {
  products: 'smart_retail_products_v1',
  customers: 'smart_retail_customers_v1',
  sales: 'smart_retail_sales_v1',
  seeded: 'smart_retail_seeded_v1',
};

interface ProductRow {
  id: string;
  name: string;
  category: string;
  purchase_price: number;
  selling_price: number;
  stock: number;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
}

interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  created_at: string;
}

interface SaleRow {
  id: string;
  product_id: string | null;
  product_name: string;
  category: string;
  customer_id: string | null;
  customer_name: string | null;
  quantity: number;
  selling_price: number;
  purchase_cost: number;
  total_revenue: number;
  profit: number;
  sale_date: string;
  created_at: string;
}

function mapProductFromRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    purchasePrice: Number(row.purchase_price),
    sellingPrice: Number(row.selling_price),
    stock: Number(row.stock),
    lowStockThreshold: Number(row.low_stock_threshold),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapProductToRow(product: Product): ProductRow {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    purchase_price: product.purchasePrice,
    selling_price: product.sellingPrice,
    stock: product.stock,
    low_stock_threshold: product.lowStockThreshold,
    created_at: product.createdAt,
    updated_at: product.updatedAt,
  };
}

function mapCustomerFromRow(row: CustomerRow): Customer {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email ?? '',
    address: row.address ?? '',
    createdAt: row.created_at,
  };
}

function mapCustomerToRow(customer: Customer): CustomerRow {
  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    address: customer.address,
    created_at: customer.createdAt,
  };
}

function mapSaleFromRow(row: SaleRow): Sale {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    category: row.category,
    customerId: row.customer_id,
    customerName: row.customer_name ?? 'Walk-in Customer',
    quantity: Number(row.quantity),
    sellingPrice: Number(row.selling_price),
    purchaseCost: Number(row.purchase_cost),
    totalRevenue: Number(row.total_revenue),
    profit: Number(row.profit),
    saleDate: row.sale_date,
    createdAt: row.created_at,
  };
}

function mapSaleToRow(sale: Sale): SaleRow {
  return {
    id: sale.id,
    product_id: sale.productId,
    product_name: sale.productName,
    category: sale.category,
    customer_id: sale.customerId,
    customer_name: sale.customerName,
    quantity: sale.quantity,
    selling_price: sale.sellingPrice,
    purchase_cost: sale.purchaseCost,
    total_revenue: sale.totalRevenue,
    profit: sale.profit,
    sale_date: sale.saleDate,
    created_at: sale.createdAt,
  };
}

function readLocal<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function createInitialDataset() {
  const products = createSampleProducts();
  const customers = createSampleCustomers();
  const sales = createSampleSales(products, customers);
  return { products, customers, sales };
}

export interface LoadedRetailData {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  backend: StorageBackend;
}

export async function loadRetailData(): Promise<LoadedRetailData> {
  if (isSupabaseConfigured() && supabase) {
    const [prodRes, custRes, saleRes] = await Promise.all([
      supabase.from('products').select('*').order('name', { ascending: true }),
      supabase.from('customers').select('*').order('name', { ascending: true }),
      supabase.from('sales').select('*').order('sale_date', { ascending: false }),
    ]);

    if (prodRes.error) throw new Error(`Supabase products error: ${prodRes.error.message}`);
    if (custRes.error) throw new Error(`Supabase customers error: ${custRes.error.message}`);
    if (saleRes.error) throw new Error(`Supabase sales error: ${saleRes.error.message}`);

    let products = (prodRes.data as ProductRow[]).map(mapProductFromRow);
    let customers = (custRes.data as CustomerRow[]).map(mapCustomerFromRow);
    let sales = (saleRes.data as SaleRow[]).map(mapSaleFromRow);

    // Populate sample data on first launch if database is empty
    if (products.length === 0 && customers.length === 0 && sales.length === 0) {
      const seed = createInitialDataset();
      const { error: pErr } = await supabase
        .from('products')
        .insert(seed.products.map(mapProductToRow));
      if (pErr) throw new Error(`Failed to seed products: ${pErr.message}`);

      const { error: cErr } = await supabase
        .from('customers')
        .insert(seed.customers.map(mapCustomerToRow));
      if (cErr) throw new Error(`Failed to seed customers: ${cErr.message}`);

      const { error: sErr } = await supabase.from('sales').insert(seed.sales.map(mapSaleToRow));
      if (sErr) throw new Error(`Failed to seed sales: ${sErr.message}`);

      products = seed.products;
      customers = seed.customers;
      sales = seed.sales;
    }

    return { products, customers, sales, backend: 'supabase' };
  }

  // Local storage persistence mode
  const isSeeded = localStorage.getItem(STORAGE_KEYS.seeded);
  if (!isSeeded) {
    const seed = createInitialDataset();
    writeLocal(STORAGE_KEYS.products, seed.products);
    writeLocal(STORAGE_KEYS.customers, seed.customers);
    writeLocal(STORAGE_KEYS.sales, seed.sales);
    localStorage.setItem(STORAGE_KEYS.seeded, 'true');
    return { ...seed, backend: 'local' };
  }

  return {
    products: readLocal<Product>(STORAGE_KEYS.products),
    customers: readLocal<Customer>(STORAGE_KEYS.customers),
    sales: readLocal<Sale>(STORAGE_KEYS.sales),
    backend: 'local',
  };
}

export async function resetDemoData(): Promise<LoadedRetailData> {
  const seed = createInitialDataset();

  if (isSupabaseConfigured() && supabase) {
    await supabase.from('sales').delete().neq('id', '');
    await supabase.from('products').delete().neq('id', '');
    await supabase.from('customers').delete().neq('id', '');

    const { error: pErr } = await supabase
      .from('products')
      .insert(seed.products.map(mapProductToRow));
    if (pErr) throw new Error(pErr.message);

    const { error: cErr } = await supabase
      .from('customers')
      .insert(seed.customers.map(mapCustomerToRow));
    if (cErr) throw new Error(cErr.message);

    const { error: sErr } = await supabase.from('sales').insert(seed.sales.map(mapSaleToRow));
    if (sErr) throw new Error(sErr.message);

    return { ...seed, backend: 'supabase' };
  }

  writeLocal(STORAGE_KEYS.products, seed.products);
  writeLocal(STORAGE_KEYS.customers, seed.customers);
  writeLocal(STORAGE_KEYS.sales, seed.sales);
  localStorage.setItem(STORAGE_KEYS.seeded, 'true');
  return { ...seed, backend: 'local' };
}

// ---------------- PRODUCT CRUD ----------------

export async function createProduct(
  input: ProductFormInput,
  currentProducts: Product[]
): Promise<Product> {
  const trimmedId = input.id.trim().toUpperCase();
  if (!trimmedId) throw new Error('Product ID is required.');
  if (currentProducts.some((p) => p.id.toUpperCase() === trimmedId)) {
    throw new Error(`Product ID "${trimmedId}" already exists.`);
  }

  const now = new Date().toISOString();
  const product: Product = {
    id: trimmedId,
    name: input.name.trim(),
    category: input.category.trim(),
    purchasePrice: Number(input.purchasePrice),
    sellingPrice: Number(input.sellingPrice),
    stock: Math.max(0, Math.floor(Number(input.stock))),
    lowStockThreshold: Math.max(0, Math.floor(Number(input.lowStockThreshold))),
    createdAt: now,
    updatedAt: now,
  };

  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase.from('products').insert(mapProductToRow(product));
    if (error) throw new Error(error.message);
    return product;
  }

  writeLocal(STORAGE_KEYS.products, [...currentProducts, product]);
  return product;
}

export async function updateProduct(
  id: string,
  input: ProductFormInput,
  currentProducts: Product[]
): Promise<Product> {
  const existing = currentProducts.find((p) => p.id === id);
  if (!existing) throw new Error('Product not found.');

  const updated: Product = {
    ...existing,
    name: input.name.trim(),
    category: input.category.trim(),
    purchasePrice: Number(input.purchasePrice),
    sellingPrice: Number(input.sellingPrice),
    stock: Math.max(0, Math.floor(Number(input.stock))),
    lowStockThreshold: Math.max(0, Math.floor(Number(input.lowStockThreshold))),
    updatedAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase
      .from('products')
      .update({
        name: updated.name,
        category: updated.category,
        purchase_price: updated.purchasePrice,
        selling_price: updated.sellingPrice,
        stock: updated.stock,
        low_stock_threshold: updated.lowStockThreshold,
        updated_at: updated.updatedAt,
      })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return updated;
  }

  writeLocal(
    STORAGE_KEYS.products,
    currentProducts.map((p) => (p.id === id ? updated : p))
  );
  return updated;
}

export async function restockProduct(
  id: string,
  addQuantity: number,
  currentProducts: Product[]
): Promise<Product> {
  const existing = currentProducts.find((p) => p.id === id);
  if (!existing) throw new Error('Product not found.');
  if (addQuantity <= 0) throw new Error('Restock quantity must be positive.');

  const updated: Product = {
    ...existing,
    stock: existing.stock + Math.floor(addQuantity),
    updatedAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase
      .from('products')
      .update({ stock: updated.stock, updated_at: updated.updatedAt })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return updated;
  }

  writeLocal(
    STORAGE_KEYS.products,
    currentProducts.map((p) => (p.id === id ? updated : p))
  );
  return updated;
}

export async function deleteProduct(id: string, currentProducts: Product[]): Promise<void> {
  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  writeLocal(
    STORAGE_KEYS.products,
    currentProducts.filter((p) => p.id !== id)
  );
}

// ---------------- CUSTOMER CRUD ----------------

export async function createCustomer(
  input: CustomerFormInput,
  currentCustomers: Customer[]
): Promise<Customer> {
  const customer: Customer = {
    id: generateId('CUS'),
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    address: input.address.trim(),
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase.from('customers').insert(mapCustomerToRow(customer));
    if (error) throw new Error(error.message);
    return customer;
  }

  writeLocal(STORAGE_KEYS.customers, [...currentCustomers, customer]);
  return customer;
}

export async function updateCustomer(
  id: string,
  input: CustomerFormInput,
  currentCustomers: Customer[]
): Promise<Customer> {
  const existing = currentCustomers.find((c) => c.id === id);
  if (!existing) throw new Error('Customer not found.');

  const updated: Customer = {
    ...existing,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    address: input.address.trim(),
  };

  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase
      .from('customers')
      .update({
        name: updated.name,
        phone: updated.phone,
        email: updated.email,
        address: updated.address,
      })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return updated;
  }

  writeLocal(
    STORAGE_KEYS.customers,
    currentCustomers.map((c) => (c.id === id ? updated : c))
  );
  return updated;
}

export async function deleteCustomer(id: string, currentCustomers: Customer[]): Promise<void> {
  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  writeLocal(
    STORAGE_KEYS.customers,
    currentCustomers.filter((c) => c.id !== id)
  );
}

// ---------------- SALES CRUD WITH AUTOMATIC STOCK UPDATES ----------------

export interface SaleMutationResult {
  sale: Sale;
  updatedProducts: Product[];
  updatedSales: Sale[];
}

export async function createSale(
  input: SaleFormInput,
  currentProducts: Product[],
  currentCustomers: Customer[],
  currentSales: Sale[]
): Promise<SaleMutationResult> {
  const product = currentProducts.find((p) => p.id === input.productId);
  if (!product) throw new Error('Please select a valid product.');

  const quantity = Math.floor(Number(input.quantity));
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error('Quantity sold must be at least 1.');
  }
  if (quantity > product.stock) {
    throw new Error(
      `Insufficient stock for "${product.name}". Available: ${product.stock} units.`
    );
  }

  const sellingPrice = Number(input.sellingPrice);
  const purchaseCost = Number(input.purchaseCost);
  const totalRevenue = Number((quantity * sellingPrice).toFixed(2));
  const profit = Number((quantity * (sellingPrice - purchaseCost)).toFixed(2));
  const customer = input.customerId
    ? currentCustomers.find((c) => c.id === input.customerId) ?? null
    : null;

  const sale: Sale = {
    id: generateId('SAL'),
    productId: product.id,
    productName: product.name,
    category: product.category,
    customerId: customer ? customer.id : null,
    customerName: customer ? customer.name : 'Walk-in Customer',
    quantity,
    sellingPrice,
    purchaseCost,
    totalRevenue,
    profit,
    saleDate: input.saleDate,
    createdAt: new Date().toISOString(),
  };

  const newStock = product.stock - quantity;
  const now = new Date().toISOString();

  if (isSupabaseConfigured() && supabase) {
    const { error: saleErr } = await supabase.from('sales').insert(mapSaleToRow(sale));
    if (saleErr) throw new Error(saleErr.message);

    const { error: prodErr } = await supabase
      .from('products')
      .update({ stock: newStock, updated_at: now })
      .eq('id', product.id);
    if (prodErr) throw new Error(prodErr.message);
  }

  const updatedProducts = currentProducts.map((p) =>
    p.id === product.id ? { ...p, stock: newStock, updatedAt: now } : p
  );
  const updatedSales = [sale, ...currentSales].sort((a, b) =>
    b.saleDate.localeCompare(a.saleDate)
  );

  if (!isSupabaseConfigured()) {
    writeLocal(STORAGE_KEYS.products, updatedProducts);
    writeLocal(STORAGE_KEYS.sales, updatedSales);
  }

  return { sale, updatedProducts, updatedSales };
}

export async function updateSale(
  saleId: string,
  input: SaleFormInput,
  currentProducts: Product[],
  currentCustomers: Customer[],
  currentSales: Sale[]
): Promise<SaleMutationResult> {
  const existingSale = currentSales.find((s) => s.id === saleId);
  if (!existingSale) throw new Error('Sale record not found.');

  const targetProduct = currentProducts.find((p) => p.id === input.productId);
  if (!targetProduct) throw new Error('Selected product no longer exists.');

  const newQty = Math.floor(Number(input.quantity));
  if (!Number.isFinite(newQty) || newQty <= 0) {
    throw new Error('Quantity sold must be at least 1.');
  }

  const now = new Date().toISOString();
  let updatedProducts = [...currentProducts];

  // Adjust stock carefully depending on whether product stayed the same or changed
  if (existingSale.productId === targetProduct.id) {
    const availableWithOld = targetProduct.stock + existingSale.quantity;
    if (newQty > availableWithOld) {
      throw new Error(
        `Insufficient stock for "${targetProduct.name}". Max editable quantity: ${availableWithOld}.`
      );
    }
    const adjustedStock = availableWithOld - newQty;
    updatedProducts = updatedProducts.map((p) =>
      p.id === targetProduct.id ? { ...p, stock: adjustedStock, updatedAt: now } : p
    );
  } else {
    if (newQty > targetProduct.stock) {
      throw new Error(
        `Insufficient stock for "${targetProduct.name}". Available: ${targetProduct.stock} units.`
      );
    }
    updatedProducts = updatedProducts.map((p) => {
      if (p.id === existingSale.productId) {
        return { ...p, stock: p.stock + existingSale.quantity, updatedAt: now };
      }
      if (p.id === targetProduct.id) {
        return { ...p, stock: p.stock - newQty, updatedAt: now };
      }
      return p;
    });
  }

  const sellingPrice = Number(input.sellingPrice);
  const purchaseCost = Number(input.purchaseCost);
  const customer = input.customerId
    ? currentCustomers.find((c) => c.id === input.customerId) ?? null
    : null;

  const updatedSale: Sale = {
    ...existingSale,
    productId: targetProduct.id,
    productName: targetProduct.name,
    category: targetProduct.category,
    customerId: customer ? customer.id : null,
    customerName: customer ? customer.name : 'Walk-in Customer',
    quantity: newQty,
    sellingPrice,
    purchaseCost,
    totalRevenue: Number((newQty * sellingPrice).toFixed(2)),
    profit: Number((newQty * (sellingPrice - purchaseCost)).toFixed(2)),
    saleDate: input.saleDate,
  };

  if (isSupabaseConfigured() && supabase) {
    const { error: saleErr } = await supabase
      .from('sales')
      .update({
        product_id: updatedSale.productId,
        product_name: updatedSale.productName,
        category: updatedSale.category,
        customer_id: updatedSale.customerId,
        customer_name: updatedSale.customerName,
        quantity: updatedSale.quantity,
        selling_price: updatedSale.sellingPrice,
        purchase_cost: updatedSale.purchaseCost,
        total_revenue: updatedSale.totalRevenue,
        profit: updatedSale.profit,
        sale_date: updatedSale.saleDate,
      })
      .eq('id', saleId);
    if (saleErr) throw new Error(saleErr.message);

    // Persist adjusted stocks for touched products
    const touchedIds = new Set([existingSale.productId, targetProduct.id].filter(Boolean));
    for (const pid of touchedIds) {
      const prod = updatedProducts.find((p) => p.id === pid);
      if (prod) {
        const { error: prodErr } = await supabase
          .from('products')
          .update({ stock: prod.stock, updated_at: now })
          .eq('id', prod.id);
        if (prodErr) throw new Error(prodErr.message);
      }
    }
  }

  const updatedSales = currentSales
    .map((s) => (s.id === saleId ? updatedSale : s))
    .sort((a, b) => b.saleDate.localeCompare(a.saleDate));

  if (!isSupabaseConfigured()) {
    writeLocal(STORAGE_KEYS.products, updatedProducts);
    writeLocal(STORAGE_KEYS.sales, updatedSales);
  }

  return { sale: updatedSale, updatedProducts, updatedSales };
}

export async function deleteSale(
  saleId: string,
  currentProducts: Product[],
  currentSales: Sale[]
): Promise<{ updatedProducts: Product[]; updatedSales: Sale[] }> {
  const existingSale = currentSales.find((s) => s.id === saleId);
  if (!existingSale) throw new Error('Sale record not found.');

  const now = new Date().toISOString();
  const updatedProducts = existingSale.productId
    ? currentProducts.map((p) =>
        p.id === existingSale.productId
          ? { ...p, stock: p.stock + existingSale.quantity, updatedAt: now }
          : p
      )
    : currentProducts;

  if (isSupabaseConfigured() && supabase) {
    const { error: delErr } = await supabase.from('sales').delete().eq('id', saleId);
    if (delErr) throw new Error(delErr.message);

    if (existingSale.productId) {
      const prod = updatedProducts.find((p) => p.id === existingSale.productId);
      if (prod) {
        const { error: prodErr } = await supabase
          .from('products')
          .update({ stock: prod.stock, updated_at: now })
          .eq('id', prod.id);
        if (prodErr) throw new Error(prodErr.message);
      }
    }
  }

  const updatedSales = currentSales.filter((s) => s.id !== saleId);

  if (!isSupabaseConfigured()) {
    writeLocal(STORAGE_KEYS.products, updatedProducts);
    writeLocal(STORAGE_KEYS.sales, updatedSales);
  }

  return { updatedProducts, updatedSales };
}
