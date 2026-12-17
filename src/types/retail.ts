export type NavSection =
  | 'dashboard'
  | 'sales'
  | 'products'
  | 'analytics'
  | 'inventory'
  | 'customers'
  | 'insights';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export interface Product {
  id: string;
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt: string;
}

export interface Sale {
  id: string;
  productId: string | null;
  productName: string;
  category: string;
  customerId: string | null;
  customerName: string;
  quantity: number;
  sellingPrice: number;
  purchaseCost: number;
  totalRevenue: number;
  profit: number;
  saleDate: string; // YYYY-MM-DD
  createdAt: string;
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface SmartInsight {
  id: string;
  type: 'positive' | 'warning' | 'info' | 'critical';
  title: string;
  message: string;
  metric?: string;
  category: 'sales' | 'inventory' | 'profit' | 'customers';
}

export interface CustomerSummary extends Customer {
  totalOrders: number;
  totalUnits: number;
  totalSpent: number;
  averageOrderValue: number;
  lastPurchaseDate: string | null;
  isRepeatCustomer: boolean;
}

export interface RestockRecommendation {
  product: Product;
  status: StockStatus;
  unitsSoldLast30Days: number;
  avgDailyVelocity: number;
  estimatedDaysLeft: number | null;
  recommendedRestockQty: number;
  estimatedRestockCost: number;
}

export type StorageBackend = 'supabase' | 'local';

export interface RetailState {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  backend: StorageBackend;
  loading: boolean;
  error: string | null;
}

export interface ProductFormInput {
  id: string;
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
}

export interface SaleFormInput {
  productId: string;
  customerId: string | null;
  quantity: number;
  sellingPrice: number;
  purchaseCost: number;
  saleDate: string;
}

export interface CustomerFormInput {
  name: string;
  phone: string;
  email: string;
  address: string;
}
