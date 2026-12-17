# Smart Retail – Small Retail Store Sales Analysis System

A modern, responsive business analytics web application designed for small retail shop owners to analyze sales, monitor profits, track inventory, identify popular products, and understand customer purchasing patterns.

## Key Features

- **Dashboard**: Total Revenue, Total Profit, Total Orders, Products Sold, Low Stock Products, Monthly Sales Overview, Daily Sales Trends, Top-Selling Products, and Sales by Product Category.
- **Sales Management**: Record new sales with automatic revenue & profit calculation, searchable sales history table, edit/delete sales with automatic stock adjustment, and CSV export.
- **Product Management**: Full CRUD for products (`Product ID`, `Name`, `Category`, `Purchase Price`, `Selling Price`, `Available Stock`, `Low Stock Threshold`), automatic unit profit & margin calculation, and low-stock warnings.
- **Analytics & Reports**: Interactive Recharts visualizations (Monthly Revenue Comparison, Weekly & Daily Sales Analysis, Best-Selling & Least-Selling Products, Category Distribution, Profit Analysis, Revenue vs. Expenses) filterable by date range and category.
- **Inventory Management**: Automatic stock deduction on sales, low-stock and out-of-stock alerts, 30-day velocity-based restocking recommendations, and quick restock actions.
- **Customer Analysis**: Store customer contact details, track total spend & order count per customer, identify repeat buyers, and view top customers.
- **Smart Insights**: Real-time insights computed directly from store data (best-selling products, month-over-month sales changes, low-stock alerts, highest-margin categories, and repeat buyer metrics).

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4
- **Charts & Icons**: Recharts, Lucide React
- **Database**: Supabase (PostgreSQL) with automatic sample data seeding & local browser storage fallback for instant zero-config preview
- **Testing**: Vitest
- **Deployment**: Configured for Vercel (`vercel.json`)

## Local Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

## Connecting Supabase (Persistent Cloud Database)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run the script in `supabase/schema.sql`.
3. Copy `.env.example` to `.env` and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
4. Restart the app. On first launch against empty Supabase tables, Smart Retail automatically seeds realistic sample products, customers, and 4 months of sales history.

## Deploying to Vercel (Public HTTPS URL)

### Option A: Using Vercel CLI
```bash
npx vercel
```
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables, then deploy to production:
```bash
npx vercel --prod
```

### Option B: Via GitHub + Vercel Dashboard
1. Push this project folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel detects Vite automatically (`Build Command: npm run build`, `Output Directory: dist`).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Environment Variables**.
5. Click **Deploy** to get your live public `https://*.vercel.app` URL.
