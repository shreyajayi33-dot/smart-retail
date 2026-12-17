import { Customer, Product, Sale } from '../types/retail';
import { toISODate } from '../utils/formatters';

export const PRODUCT_CATEGORIES = [
  'Snacks & Biscuits',
  'Beverages',
  'Cooking Essentials',
  'Dairy & Breakfast',
  'Grains & Staples',
  'Personal Care & Home',
] as const;

export function createSampleProducts(referenceDate = new Date()): Product[] {
  const timestamp = referenceDate.toISOString();

  return [
    {
      id: 'PRD-101',
      name: 'Classic Butter Biscuits (Pack)',
      category: 'Snacks & Biscuits',
      purchasePrice: 1.2,
      sellingPrice: 2.1,
      stock: 46,
      lowStockThreshold: 15,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-102',
      name: 'Chocolate Cream Biscuits',
      category: 'Snacks & Biscuits',
      purchasePrice: 1.35,
      sellingPrice: 2.25,
      stock: 34,
      lowStockThreshold: 12,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-103',
      name: 'Crunchy Salted Potato Chips',
      category: 'Snacks & Biscuits',
      purchasePrice: 0.9,
      sellingPrice: 1.65,
      stock: 29,
      lowStockThreshold: 12,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-104',
      name: 'Cold Brew Iced Tea 500ml',
      category: 'Beverages',
      purchasePrice: 0.85,
      sellingPrice: 2.2,
      stock: 52,
      lowStockThreshold: 15,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-105',
      name: 'Fresh Mango Juice 1L',
      category: 'Beverages',
      purchasePrice: 1.4,
      sellingPrice: 3.4,
      stock: 31,
      lowStockThreshold: 12,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-106',
      name: 'Sparkling Mineral Water 750ml',
      category: 'Beverages',
      purchasePrice: 0.45,
      sellingPrice: 1.3,
      stock: 64,
      lowStockThreshold: 20,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-107',
      name: 'Sunflower Cooking Oil 1L',
      category: 'Cooking Essentials',
      purchasePrice: 3.2,
      sellingPrice: 4.5,
      stock: 4,
      lowStockThreshold: 12,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-108',
      name: 'Pure Olive Oil 500ml',
      category: 'Cooking Essentials',
      purchasePrice: 4.9,
      sellingPrice: 6.8,
      stock: 0,
      lowStockThreshold: 8,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-109',
      name: 'Iodized Sea Salt 1kg',
      category: 'Cooking Essentials',
      purchasePrice: 0.55,
      sellingPrice: 1.05,
      stock: 27,
      lowStockThreshold: 10,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-110',
      name: 'Whole Fresh Milk 1L',
      category: 'Dairy & Breakfast',
      purchasePrice: 1.3,
      sellingPrice: 2.0,
      stock: 24,
      lowStockThreshold: 10,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-111',
      name: 'Farm Brown Eggs (12 Pack)',
      category: 'Dairy & Breakfast',
      purchasePrice: 2.25,
      sellingPrice: 3.45,
      stock: 6,
      lowStockThreshold: 10,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-112',
      name: 'Whole Wheat Bread Loaf',
      category: 'Dairy & Breakfast',
      purchasePrice: 1.1,
      sellingPrice: 1.9,
      stock: 19,
      lowStockThreshold: 10,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-113',
      name: 'Premium Basmati Rice 5kg',
      category: 'Grains & Staples',
      purchasePrice: 6.4,
      sellingPrice: 9.2,
      stock: 18,
      lowStockThreshold: 8,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-114',
      name: 'Organic Brown Sugar 1kg',
      category: 'Grains & Staples',
      purchasePrice: 1.5,
      sellingPrice: 2.4,
      stock: 3,
      lowStockThreshold: 10,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-115',
      name: 'Herbal Bath Soap (3 Pack)',
      category: 'Personal Care & Home',
      purchasePrice: 1.85,
      sellingPrice: 3.1,
      stock: 26,
      lowStockThreshold: 10,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'PRD-116',
      name: 'Liquid Dishwash Gel 750ml',
      category: 'Personal Care & Home',
      purchasePrice: 1.75,
      sellingPrice: 2.95,
      stock: 0,
      lowStockThreshold: 8,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];
}

export function createSampleCustomers(referenceDate = new Date()): Customer[] {
  const timestamp = referenceDate.toISOString();
  return [
    {
      id: 'CUS-201',
      name: 'Aarav Mehta',
      phone: '+1 (555) 234-8910',
      email: 'aarav.mehta@example.com',
      address: '14 Maple Street, Apt 3B',
      createdAt: timestamp,
    },
    {
      id: 'CUS-202',
      name: 'Priya Sharma',
      phone: '+1 (555) 398-4421',
      email: 'priya.sharma@example.com',
      address: '82 Oakwood Avenue',
      createdAt: timestamp,
    },
    {
      id: 'CUS-203',
      name: 'Daniel Brooks',
      phone: '+1 (555) 471-9032',
      email: 'daniel.b@example.com',
      address: '309 Riverview Road',
      createdAt: timestamp,
    },
    {
      id: 'CUS-204',
      name: 'Elena Rodriguez',
      phone: '+1 (555) 612-7745',
      email: 'elena.r@example.com',
      address: '27 Cedar Lane',
      createdAt: timestamp,
    },
    {
      id: 'CUS-205',
      name: 'Marcus Johnson',
      phone: '+1 (555) 784-1190',
      email: 'marcus.j@example.com',
      address: '518 Pinecrest Blvd',
      createdAt: timestamp,
    },
    {
      id: 'CUS-206',
      name: 'Nadia Patel',
      phone: '+1 (555) 890-3367',
      email: 'nadia.patel@example.com',
      address: '91 Elm Court',
      createdAt: timestamp,
    },
    {
      id: 'CUS-207',
      name: 'Liam O’Connor',
      phone: '+1 (555) 945-2088',
      email: 'liam.oc@example.com',
      address: '63 Birchwood Drive',
      createdAt: timestamp,
    },
    {
      id: 'CUS-208',
      name: 'Sofia Kim',
      phone: '+1 (555) 311-6542',
      email: 'sofia.kim@example.com',
      address: '405 Sunset Terrace',
      createdAt: timestamp,
    },
  ];
}

function clampDayInMonth(year: number, monthIndex: number, desiredDay: number, maxDay?: number): Date {
  const lastDayOfMonth = new Date(year, monthIndex + 1, 0).getDate();
  const upperBound = maxDay ? Math.min(lastDayOfMonth, maxDay) : lastDayOfMonth;
  const safeDay = Math.max(1, Math.min(desiredDay, upperBound));
  return new Date(year, monthIndex, safeDay);
}

export function createSampleSales(
  products: Product[],
  customers: Customer[],
  referenceDate = new Date()
): Sale[] {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const customerMap = new Map(customers.map((c) => [c.id, c]));

  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const todayDay = referenceDate.getDate();

  interface SeedSpec {
    monthOffset: number; // 0 = current month, -1 = last month, etc.
    dayHint: number;
    productId: string;
    customerId: string | null;
    quantity: number;
  }

  const specs: SeedSpec[] = [
    // 3 months ago
    { monthOffset: -3, dayHint: 4, productId: 'PRD-101', customerId: 'CUS-202', quantity: 14 },
    { monthOffset: -3, dayHint: 9, productId: 'PRD-113', customerId: 'CUS-201', quantity: 5 },
    { monthOffset: -3, dayHint: 14, productId: 'PRD-104', customerId: 'CUS-203', quantity: 16 },
    { monthOffset: -3, dayHint: 19, productId: 'PRD-107', customerId: 'CUS-204', quantity: 8 },
    { monthOffset: -3, dayHint: 24, productId: 'PRD-110', customerId: 'CUS-205', quantity: 12 },
    { monthOffset: -3, dayHint: 27, productId: 'PRD-115', customerId: 'CUS-206', quantity: 6 },

    // 2 months ago
    { monthOffset: -2, dayHint: 3, productId: 'PRD-101', customerId: 'CUS-201', quantity: 18 },
    { monthOffset: -2, dayHint: 7, productId: 'PRD-105', customerId: 'CUS-202', quantity: 11 },
    { monthOffset: -2, dayHint: 11, productId: 'PRD-113', customerId: 'CUS-204', quantity: 6 },
    { monthOffset: -2, dayHint: 16, productId: 'PRD-107', customerId: 'CUS-202', quantity: 9 },
    { monthOffset: -2, dayHint: 20, productId: 'PRD-106', customerId: 'CUS-207', quantity: 20 },
    { monthOffset: -2, dayHint: 25, productId: 'PRD-111', customerId: 'CUS-203', quantity: 10 },
    { monthOffset: -2, dayHint: 28, productId: 'PRD-112', customerId: null, quantity: 15 },

    // Last month (monthOffset = -1)
    { monthOffset: -1, dayHint: 2, productId: 'PRD-101', customerId: 'CUS-202', quantity: 16 },
    { monthOffset: -1, dayHint: 4, productId: 'PRD-104', customerId: 'CUS-201', quantity: 14 },
    { monthOffset: -1, dayHint: 7, productId: 'PRD-113', customerId: 'CUS-205', quantity: 7 },
    { monthOffset: -1, dayHint: 10, productId: 'PRD-107', customerId: 'CUS-206', quantity: 10 },
    { monthOffset: -1, dayHint: 12, productId: 'PRD-102', customerId: 'CUS-203', quantity: 12 },
    { monthOffset: -1, dayHint: 15, productId: 'PRD-105', customerId: 'CUS-202', quantity: 9 },
    { monthOffset: -1, dayHint: 18, productId: 'PRD-110', customerId: 'CUS-204', quantity: 14 },
    { monthOffset: -1, dayHint: 21, productId: 'PRD-111', customerId: 'CUS-201', quantity: 8 },
    { monthOffset: -1, dayHint: 23, productId: 'PRD-106', customerId: 'CUS-207', quantity: 18 },
    { monthOffset: -1, dayHint: 25, productId: 'PRD-115', customerId: 'CUS-202', quantity: 8 },
    { monthOffset: -1, dayHint: 27, productId: 'PRD-108', customerId: 'CUS-205', quantity: 4 },
    { monthOffset: -1, dayHint: 29, productId: 'PRD-112', customerId: null, quantity: 14 },

    // Current month (monthOffset = 0) — revenue higher than last month, Biscuits top seller!
    { monthOffset: 0, dayHint: 1, productId: 'PRD-101', customerId: 'CUS-202', quantity: 22 },
    { monthOffset: 0, dayHint: 2, productId: 'PRD-104', customerId: 'CUS-201', quantity: 18 },
    { monthOffset: 0, dayHint: 3, productId: 'PRD-113', customerId: 'CUS-202', quantity: 8 },
    { monthOffset: 0, dayHint: 5, productId: 'PRD-101', customerId: 'CUS-204', quantity: 24 },
    { monthOffset: 0, dayHint: 6, productId: 'PRD-105', customerId: 'CUS-203', quantity: 12 },
    { monthOffset: 0, dayHint: 8, productId: 'PRD-107', customerId: 'CUS-201', quantity: 11 },
    { monthOffset: 0, dayHint: 9, productId: 'PRD-106', customerId: 'CUS-206', quantity: 22 },
    { monthOffset: 0, dayHint: 10, productId: 'PRD-102', customerId: 'CUS-205', quantity: 16 },
    { monthOffset: 0, dayHint: 11, productId: 'PRD-110', customerId: 'CUS-202', quantity: 15 },
    { monthOffset: 0, dayHint: 12, productId: 'PRD-101', customerId: 'CUS-206', quantity: 20 },
    { monthOffset: 0, dayHint: 13, productId: 'PRD-111', customerId: 'CUS-204', quantity: 9 },
    { monthOffset: 0, dayHint: 14, productId: 'PRD-103', customerId: null, quantity: 14 },
    { monthOffset: 0, dayHint: 15, productId: 'PRD-115', customerId: 'CUS-208', quantity: 9 },
    { monthOffset: 0, dayHint: 16, productId: 'PRD-114', customerId: 'CUS-201', quantity: 7 },
    { monthOffset: 0, dayHint: 17, productId: 'PRD-104', customerId: 'CUS-202', quantity: 14 },
    { monthOffset: 0, dayHint: 17, productId: 'PRD-109', customerId: 'CUS-203', quantity: 5 },
  ];

  return specs
    .map((spec, idx) => {
      const product = productMap.get(spec.productId);
      if (!product) return null;
      const customer = spec.customerId ? customerMap.get(spec.customerId) ?? null : null;

      // Keep current-month dates scaled inside [1..todayDay] so there are no future dates
      const rawDay =
        spec.monthOffset === 0
          ? Math.max(1, Math.round((spec.dayHint / 17) * todayDay))
          : spec.dayHint;

      const saleDateObj = clampDayInMonth(
        year,
        month + spec.monthOffset,
        rawDay,
        spec.monthOffset === 0 ? todayDay : undefined
      );
      const saleDate = toISODate(saleDateObj);

      const totalRevenue = Number((spec.quantity * product.sellingPrice).toFixed(2));
      const profit = Number(
        (spec.quantity * (product.sellingPrice - product.purchasePrice)).toFixed(2)
      );

      const sale: Sale = {
        id: `SAL-${String(1001 + idx)}`,
        productId: product.id,
        productName: product.name,
        category: product.category,
        customerId: customer ? customer.id : null,
        customerName: customer ? customer.name : 'Walk-in Customer',
        quantity: spec.quantity,
        sellingPrice: product.sellingPrice,
        purchaseCost: product.purchasePrice,
        totalRevenue,
        profit,
        saleDate,
        createdAt: saleDateObj.toISOString(),
      };
      return sale;
    })
    .filter((item): item is Sale => item !== null)
    .sort((a, b) => b.saleDate.localeCompare(a.saleDate));
}
