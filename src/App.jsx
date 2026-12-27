import React, { useState, useEffect } from 'react';
import Sidebar from './components/common/Sidebar';
import Header from './components/common/Header';
import Toast from './components/common/Toast';
import Modal from './components/common/Modal';
import AccessDenied from './components/common/AccessDenied';
import ErrorBoundary from './components/common/ErrorBoundary';

// Auth Integration
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './screens/LoginScreen';
import { AppShellSkeleton, LoginScreenSkeleton } from './components/common/Skeleton';

// Screens (Lazy Loaded for Optimal Bundle Splitting & Fast TTI)
const DashboardScreen = React.lazy(() => import('./screens/DashboardScreen'));
const ProductionScreen = React.lazy(() => import('./screens/ProductionScreen'));
const WorkOrderDetailScreen = React.lazy(() => import('./screens/WorkOrderDetailScreen'));
const SpindleRegistryScreen = React.lazy(() => import('./screens/SpindleRegistryScreen'));
const SpindleDetailScreen = React.lazy(() => import('./screens/SpindleDetailScreen'));
const ServiceScreen = React.lazy(() => import('./screens/ServiceScreen'));
const InventoryScreen = React.lazy(() => import('./screens/InventoryScreen'));
const QualityScreen = React.lazy(() => import('./screens/QualityScreen'));
const WorkforceScreen = React.lazy(() => import('./screens/WorkforceScreen'));
const DispatchScreen = React.lazy(() => import('./screens/DispatchScreen'));
const SalesScreen = React.lazy(() => import('./screens/SalesScreen'));
const CustomersScreen = React.lazy(() => import('./screens/CustomersScreen'));
const SuppliersScreen = React.lazy(() => import('./screens/SuppliersScreen'));
const InvoicesScreen = React.lazy(() => import('./screens/InvoicesScreen'));
const PaymentsScreen = React.lazy(() => import('./screens/PaymentsScreen'));
const PurchaseOrderScreen = React.lazy(() => import('./screens/PurchaseOrderScreen'));
const ProformaInvoiceScreen = React.lazy(() => import('./screens/ProformaInvoiceScreen'));
const EWayBillScreen = React.lazy(() => import('./screens/EWayBillScreen'));
const ReportsScreen = React.lazy(() => import('./screens/ReportsScreen'));
const SettingsScreen = React.lazy(() => import('./screens/SettingsScreen'));
const DocumentsScreen = React.lazy(() => import('./screens/DocumentsScreen'));
const NotificationsScreen = React.lazy(() => import('./screens/NotificationsScreen'));
const EmailActivityScreen = React.lazy(() => import('./screens/EmailActivityScreen'));
import PWAUpdatePrompt from './components/pwa/PWAUpdatePrompt';
import PWAOfflineNotice from './components/pwa/PWAOfflineNotice';

import { WORK_ORDERS, SPINDLES } from './data/mockData';

// Helper to resolve initial screen from PWA shortcut query parameters
const getInitialScreen = () => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const screenParam = params.get('screen');
    const validScreens = [
      'dashboard', 'production', 'workforce', 'dispatch', 'work-order-detail',
      'spindles', 'spindle-detail', 'service', 'inventory', 'quality',
      'sales', 'customers', 'contacts', 'suppliers', 'invoices', 'payments',
      'purchase-orders', 'proforma-invoices', 'e-way-bills', 'sales-activity',
      'documents', 'notifications', 'email-activity', 'reports', 'settings'
    ];
    if (screenParam && validScreens.includes(screenParam)) {
      return screenParam;
    }
  }
  return 'dashboard';
};

function AppContent() {
  const { isAuthenticated, isLoading, isLoggingIn, isLoggingOut, canAccessScreen, role } = useAuth();

  const [currentScreen, setCurrentScreen] = useState(getInitialScreen);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState(null);
  const [selectedSpindle, setSelectedSpindle] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [quickActionOpen, setQuickActionOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Toast notification system
  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  // Keyboard shortcut listener (Ctrl+K or ⌘K for search focus)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('.global-search input');
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Ensure user screen is permitted when role changes
  useEffect(() => {
    if (isAuthenticated && !canAccessScreen(currentScreen)) {
      const defaultScreen = role === 'OPERATOR' || role === 'EMPLOYEE' ? 'workforce' : 'dashboard';
      setCurrentScreen(defaultScreen);
    }
  }, [role, isAuthenticated, canAccessScreen, currentScreen]);

  const handleGlobalSearch = (query) => {
    setSearchQuery(query);
  };

  const handleSelectSearchResult = (targetScreen, item) => {
    if (canAccessScreen(targetScreen)) {
      setCurrentScreen(targetScreen);
      setSearchQuery('');
      if (item) {
        addToast(`Opened ${item.docType || 'record'}: ${item.docNumber || item.title}`);
      }
    } else {
      addToast(`Access to ${targetScreen} is restricted for your role (${roleLabel || role})`, 'warning');
    }
  };

  // 1. Logging out state -> Show Login Screen Skeleton
  if (isLoggingOut) {
    return <LoginScreenSkeleton message="Securely signing out of plant session..." />;
  }

  // 2. Logging in state -> Show App Shell Skeleton
  if (isLoggingIn) {
    return <AppShellSkeleton message="Authenticating & Loading Precision ERP..." />;
  }

  // 3. Initial splash / session boot loading state
  if (isLoading) {
    return isAuthenticated ? (
      <AppShellSkeleton message="Restoring Precision ERP Workspace..." />
    ) : (
      <LoginScreenSkeleton message="Initializing Precision ERP Portal..." />
    );
  }

  // 4. Unauthenticated User State
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // 3. Screen Router
  const renderScreen = () => {
    // Role-based route protection: Verify access to requested screen
    if (!canAccessScreen(currentScreen)) {
      return (
        <AccessDenied 
          attemptedScreen={currentScreen} 
          onNavigate={setCurrentScreen} 
        />
      );
    }

    switch (currentScreen) {
      case 'dashboard':
        return (
          <DashboardScreen 
            onNavigate={setCurrentScreen}
            onSelectWorkOrder={setSelectedWorkOrder}
            onNotify={addToast}
          />
        );
      case 'production':
        return (
          <ProductionScreen 
            onNavigate={setCurrentScreen}
            onSelectWorkOrder={setSelectedWorkOrder}
            onNotify={addToast}
          />
        );
      case 'workforce':
        return (
          <WorkforceScreen 
            onNavigate={setCurrentScreen}
            onSelectWorkOrder={setSelectedWorkOrder}
            onNotify={addToast}
          />
        );
      case 'dispatch':
        return (
          <DispatchScreen 
            onNavigate={setCurrentScreen}
            onSelectWorkOrder={setSelectedWorkOrder}
            onSelectSpindle={setSelectedSpindle}
            onNotify={addToast}
          />
        );
      case 'work-order-detail':
        return (
          <WorkOrderDetailScreen 
            key={selectedWorkOrder?.id || selectedWorkOrder?.dbId || 'wo-detail'}
            workOrder={selectedWorkOrder}
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'spindles':
        return (
          <SpindleRegistryScreen 
            onNavigate={setCurrentScreen}
            onSelectSpindle={setSelectedSpindle}
            onNotify={addToast}
          />
        );
      case 'spindle-detail':
        return (
          <SpindleDetailScreen 
            spindle={selectedSpindle}
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'service':
        return (
          <ServiceScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'inventory':
        return (
          <InventoryScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'quality':
        return (
          <QualityScreen 
            onNotify={addToast}
          />
        );
      case 'sales':
        return (
          <SalesScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'customers':
      case 'contacts':
        return (
          <CustomersScreen 
            initialTab={currentScreen === 'contacts' ? 'contacts' : 'ledger'}
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'suppliers':
        return (
          <SuppliersScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'invoices':
        return (
          <InvoicesScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'payments':
        return (
          <PaymentsScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'purchase-orders':
        return (
          <PurchaseOrderScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'proforma-invoices':
        return (
          <ProformaInvoiceScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'e-way-bills':
        return (
          <EWayBillScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'sales-activity':
        return (
          <SalesScreen 
            initialTab="activity"
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'documents':
        return (
          <DocumentsScreen 
            onNotify={addToast}
          />
        );
      case 'notifications':
        return (
          <NotificationsScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'email-activity':
        return (
          <EmailActivityScreen 
            onNavigate={setCurrentScreen}
            onNotify={addToast}
          />
        );
      case 'reports':
        return (
          <ReportsScreen 
            onNotify={addToast}
          />
        );
      case 'settings':
        return (
          <SettingsScreen 
            onNotify={addToast}
          />
        );
      default:
        return (
          <DashboardScreen 
            onNavigate={setCurrentScreen}
            onSelectWorkOrder={setSelectedWorkOrder}
            onNotify={addToast}
          />
        );
    }
  };

  // Filter quick actions by authorized screens
  const permittedQuickActions = [
    { label: 'Create Purchase Order (PO)', desc: 'Issue PO to Schaeffler, Bharat Steel, or OTT Jakob', screen: 'purchase-orders' },
    { label: 'Issue Proforma Invoice (PI)', desc: 'Generate advance payment proforma linked to Sales Order', screen: 'proforma-invoices' },
    { label: 'Generate E-Way Bill (EWB)', desc: 'Create dispatch transit pass for customer consignment', screen: 'e-way-bills' },
    { label: 'Draft Precision Quotation', desc: 'Prepare proposal with 18% GST and terms', screen: 'sales' },
    { label: 'Launch New Work Order', desc: 'Initialize traveler for CNC machining & grinding', screen: 'production' },
    { label: 'Register Spindle Serial Asset', desc: 'Add new manufactured unit to digital fleet registry', screen: 'spindles' },
    { label: 'Log Inward Service / Overhaul', desc: 'Create inspection ticket for customer rebuild', screen: 'service' },
    { label: 'Final QC Air Gauge Inspection', desc: 'Perform micron dial test indicator sign-off', screen: 'quality' },
  ].filter(action => canAccessScreen(action.screen));

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => {
          setIsSidebarCollapsed(!isSidebarCollapsed);
          addToast(!isSidebarCollapsed ? "Sidebar closed. Full screen mode active." : "Sidebar expanded.");
        }}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Area */}
      <div className="app-main">
        {/* Top Header */}
        <Header 
          currentScreen={currentScreen}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => {
            setIsSidebarCollapsed(!isSidebarCollapsed);
            addToast(!isSidebarCollapsed ? "Sidebar closed. Full screen mode active." : "Sidebar expanded.");
          }}
          onToggleMobile={() => setIsMobileOpen(!isMobileOpen)}
          onOpenQuickAction={() => setQuickActionOpen(true)}
          onSearch={handleGlobalSearch}
          searchQuery={searchQuery}
          onNavigate={handleSelectSearchResult}
          onNotify={addToast}
        />

        {/* Dynamic Screen View */}
        <ErrorBoundary key={currentScreen}>
          <React.Suspense fallback={<AppShellSkeleton message="Loading module..." />}>
            {renderScreen()}
          </React.Suspense>
        </ErrorBoundary>
      </div>

      {/* Toast Notification Container */}
      <Toast toasts={toasts} />

      {/* Global Quick Action Modal */}
      <Modal
        isOpen={quickActionOpen}
        onClose={() => setQuickActionOpen(false)}
        title="GPS Spindle - Rapid Shop Floor Action"
        maxWidth="500px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {permittedQuickActions.map((action, idx) => (
            <div 
              key={idx}
              style={{
                padding: '12px 16px',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                transition: 'all 0.15s',
                backgroundColor: 'var(--bg-surface-subtle)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.backgroundColor = '#FAF0F3';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface-subtle)';
              }}
              onClick={() => {
                setQuickActionOpen(false);
                setCurrentScreen(action.screen);
                addToast(`Switched to ${action.label}`);
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-main)' }}>{action.label}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{action.desc}</div>
            </div>
          ))}
          {permittedQuickActions.length === 0 && (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '12px', textAlign: 'center' }}>
              No quick actions available for your current role.
            </div>
          )}
        </div>
      </Modal>

      {/* Controlled PWA Update Prompt */}
      <PWAUpdatePrompt />

      {/* Network Connectivity Monitor */}
      <PWAOfflineNotice />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
