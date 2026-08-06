/**
 * Navbar — Top app bar.
 * Shows page title, back button (on sub-pages), and right actions.
 */
import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Moon, Sun, Lock, CloudOff, RefreshCcw } from 'lucide-react';
import { getSyncQueue } from '@/services/api';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

// Page title map
const PAGE_TITLES = {
  '/':                  'Dashboard',
  '/transactions':      'Transactions',
  '/add-expense':       'Add Expense',
  '/add-income':        'Add Income',
  '/reports':           'Reports',
  '/budget':            'Budget',
  '/settings':          'Settings',
  '/manage-categories': 'Manage Categories',
};

// Pages that show a back button instead of the app logo
const SUB_PAGES = ['/add-expense', '/add-income', '/manage-categories', '/budget'];

export default function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { pinEnabled, lock } = useAuth();

  const isSubPage = SUB_PAGES.includes(location.pathname);
  const title = PAGE_TITLES[location.pathname] || 'Expense Tracker';

  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [syncCount, setSyncCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setSyncCount(getSyncQueue().length);
    const handleOnline = () => { setIsOffline(false); setSyncing(true); };
    const handleOffline = () => { setIsOffline(true); setSyncing(false); };
    const handleQueue = () => setSyncCount(getSyncQueue().length);
    const handleSyncComplete = () => { setSyncing(false); setSyncCount(getSyncQueue().length); };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('app-sync-queue-updated', handleQueue);
    window.addEventListener('app-sync-complete', handleSyncComplete);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('app-sync-queue-updated', handleQueue);
      window.removeEventListener('app-sync-complete', handleSyncComplete);
    };
  }, []);

  return (
    <header
      id="app-navbar"
      className="
        sticky top-0 z-20 flex items-center gap-3 px-4 h-14
        border-b transition-colors duration-200
      "
      style={{
        backgroundColor: 'var(--bg-nav)',
        borderColor:     'var(--border-color)',
        paddingTop:      'env(safe-area-inset-top)',
      }}
    >
      {/* Left: back button or logo */}
      {isSubPage ? (
        <button
          id="nav-back-btn"
          onClick={() => navigate(-1)}
          className="btn-icon tap-target"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center shadow-primary flex-shrink-0">
            <span className="text-white text-base font-bold font-display">₹</span>
          </div>
        </div>
      )}

      {/* Title */}
      <h1 className="flex-1 text-base font-bold font-display truncate" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h1>

      {/* Right actions */}
      <div className="flex items-center gap-1">
        {/* Sync Indicator */}
        {isOffline ? (
          <div className="flex items-center gap-1 text-danger-500 mr-2" title="Offline">
            <CloudOff size={16} />
            {syncCount > 0 && <span className="text-xs font-bold">{syncCount}</span>}
          </div>
        ) : syncCount > 0 || syncing ? (
          <div className="flex items-center gap-1 text-primary-500 mr-2" title="Syncing">
            <RefreshCcw size={16} className={syncing ? 'animate-spin' : ''} />
            <span className="text-xs font-bold">{syncCount}</span>
          </div>
        ) : null}

        {/* Theme toggle */}
        <button
          id="theme-toggle-btn"
          onClick={toggleTheme}
          className="btn-icon tap-target"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark
            ? <Sun  size={18} className="text-warning-400" />
            : <Moon size={18} />
          }
        </button>

        {/* Lock button (only when PIN is enabled) */}
        {pinEnabled && (
          <button
            id="lock-btn"
            onClick={lock}
            className="btn-icon tap-target"
            aria-label="Lock app"
          >
            <Lock size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
