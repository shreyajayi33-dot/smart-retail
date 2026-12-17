import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { StorageInfoModal } from './components/layout/StorageInfoModal';
import { ToastContainer } from './components/layout/ToastContainer';
import { SaleFormModal } from './components/sales/SaleFormModal';
import { RetailProvider, useRetail } from './context/RetailContext';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CustomersPage } from './pages/CustomersPage';
import { DashboardPage } from './pages/DashboardPage';
import { InventoryPage } from './pages/InventoryPage';
import { ProductsPage } from './pages/ProductsPage';
import { SalesPage } from './pages/SalesPage';
import { SmartInsightsPage } from './pages/SmartInsightsPage';
import { NavSection, Sale } from './types/retail';
import { generateSmartInsights, getStockStatus } from './utils/analytics';

const VALID_SECTIONS: NavSection[] = [
  'dashboard',
  'sales',
  'products',
  'analytics',
  'inventory',
  'customers',
  'insights',
];

function getInitialSection(): NavSection {
  const hash = window.location.hash.replace('#', '') as NavSection;
  return VALID_SECTIONS.includes(hash) ? hash : 'dashboard';
}

function AppShell() {
  const {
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
    reloadData,
  } = useRetail();

  const [activeSection, setActiveSection] = useState<NavSection>(getInitialSection);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saleModalOpen, setSaleModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [storageModalOpen, setStorageModalOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as NavSection;
      if (VALID_SECTIONS.includes(hash)) setActiveSection(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    window.location.hash = section;
  };

  const lowStockCount = useMemo(
    () => products.filter((p) => getStockStatus(p) !== 'in_stock').length,
    [products]
  );

  const insightsCount = useMemo(
    () => generateSmartInsights(products, sales, customers, currency).length,
    [products, sales, customers, currency]
  );

  const openNewSaleModal = () => {
    setEditingSale(null);
    setSaleModalOpen(true);
  };

  const openEditSaleModal = (sale: Sale) => {
    setEditingSale(sale);
    setSaleModalOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelect={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        lowStockCount={lowStockCount}
        insightsCount={insightsCount}
        backend={backend}
        onOpenStorageModal={() => setStorageModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          currency={currency}
          onChangeCurrency={setCurrency}
          onQuickAddSale={openNewSaleModal}
          onRefresh={() => void reloadData()}
          loading={loading}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {error && (
            <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-800">
              {error}
            </div>
          )}

          {loading && products.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                />
              ))}
            </div>
          ) : (
            <>
              {activeSection === 'dashboard' && <DashboardPage onNavigate={handleNavigate} />}
              {activeSection === 'sales' && (
                <SalesPage
                  onOpenNewSale={openNewSaleModal}
                  onEditSale={openEditSaleModal}
                />
              )}
              {activeSection === 'products' && <ProductsPage />}
              {activeSection === 'analytics' && <AnalyticsPage />}
              {activeSection === 'inventory' && <InventoryPage />}
              {activeSection === 'customers' && <CustomersPage />}
              {activeSection === 'insights' && (
                <SmartInsightsPage onNavigate={handleNavigate} />
              )}
            </>
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-6 py-3.5 text-center text-xs text-slate-500">
          Smart Retail – Small Retail Store Sales Analysis System • Built for small shop owners
        </footer>
      </div>

      <SaleFormModal
        open={saleModalOpen}
        editingSale={editingSale}
        onClose={() => {
          setSaleModalOpen(false);
          setEditingSale(null);
        }}
      />

      <StorageInfoModal
        open={storageModalOpen}
        onClose={() => setStorageModalOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export function App() {
  return (
    <RetailProvider>
      <AppShell />
    </RetailProvider>
  );
}

export default App;
