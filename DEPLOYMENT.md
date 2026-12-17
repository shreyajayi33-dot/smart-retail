# Deployment Guide – Smart Retail (Supabase + Vercel)

Follow these steps to publish **Smart Retail – Small Retail Store Sales Analysis System** to a live public HTTPS URL with persistent cloud database storage.

---

## Step 1: Set Up Supabase Database (Free Tier)

1. Sign in or create an account at [https://supabase.com](https://supabase.com).
2. Click **New Project**, choose an organization, give it a name (e.g., `smart-retail`), set a database password, and click **Create new project**.
3. Wait ~1 minute for provisioning, then open **SQL Editor** in the left sidebar.
4. Copy the entire contents of `supabase/schema.sql`, paste it into a new SQL query, and click **Run**.
   - This creates the `products`, `customers`, and `sales` tables, indexes, and RLS policies.
5. Go to **Project Settings → API** and copy:
   - **Project URL** (looks like `https://abcdefghijkl.supabase.co`)
   - **anon public key**

---

## Step 2: Deploy to Vercel (Public HTTPS URL)

### Method 1: Vercel CLI (Fastest from Terminal)

1. Install or run Vercel CLI inside `smart-retail`:
   ```bash
   npx vercel login
   npx vercel
   ```
2. Follow the prompts:
   - Set up and deploy? **Yes**
   - Framework Preset: **Vite** (auto-detected via `vercel.json`)
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Add your Supabase environment variables to Vercel:
   ```bash
   npx vercel env add VITE_SUPABASE_URL
   npx vercel env add VITE_SUPABASE_ANON_KEY
   ```
   (Paste your values when prompted and select **Production**, **Preview**, and **Development**.)
4. Deploy to production to receive your live HTTPS link:
   ```bash
   npx vercel --prod
   ```

### Method 2: GitHub + Vercel Dashboard (Zero CLI)

1. Create a new GitHub repository and push the `smart-retail` directory:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Smart Retail Sales Analysis System"
   git branch -M main
   git remote add origin https://github.com/<your-username>/smart-retail.git
   git push -u origin main
   ```
2. Visit [https://vercel.com/new](https://vercel.com/new) and import your `smart-retail` GitHub repository.
3. Expand **Environment Variables** and add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key
4. Click **Deploy**.
5. Once complete, Vercel provides your permanent shareable URL (e.g. `https://smart-retail.vercel.app`).

---

## First-Launch Verification Checklist

1. Open your live `https://*.vercel.app` URL on desktop and mobile.
2. Confirm the sidebar footer badge displays **Supabase Connected** (with a green indicator dot).
3. Verify the Dashboard loads immediately with realistic sample products, customers, and sales.
4. Record a test sale and verify that:
   - Total Revenue & Profit update immediately.
   - Product stock decreases automatically in **Inventory**.
   - **Smart Insights** recalculates dynamically.
