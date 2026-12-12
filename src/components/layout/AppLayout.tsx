import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ServiceWorkerStatus } from '../common/ServiceWorkerStatus';
import { TaskFormModal } from '../tasks/TaskFormModal';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

/**
 * The persistent shell around every page.
 * It owns the mobile navigation state and the global "New task" dialog.
 */
export function AppLayout() {
  const { preferences, storageError } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const location = useLocation();

  // Close the drawer whenever the route changes.
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  // Let Escape close the mobile drawer.
  useEffect(() => {
    if (!mobileNavOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileNavOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileNavOpen]);

  return (
    <div
      className={`app-shell${
        preferences.sidebarCollapsed ? ' app-shell--collapsed' : ''
      }`}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {mobileNavOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <div className="main-area">
        <Header
          onOpenSidebar={() => setMobileNavOpen(true)}
          onQuickAdd={() => setQuickAddOpen(true)}
        />

        <main id="main-content" className="main-content" tabIndex={-1}>
          {storageError !== null && (
            <div className="alert alert--error" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <span>{storageError}</span>
            </div>
          )}

          <Outlet />
        </main>
      </div>

      <TaskFormModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
      />

      <ServiceWorkerStatus />
    </div>
  );
}
