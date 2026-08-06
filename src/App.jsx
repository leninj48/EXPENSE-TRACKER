/**
 * App.jsx — root component.
 * Sets up routing and context providers.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { AppProvider } from '@/context/AppContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import Layout from '@/components/layout/Layout';
import PinLock    from '@/pages/PinLock';
import Dashboard  from '@/pages/Dashboard';
import Transactions from '@/pages/Transactions';
import AddExpense from '@/pages/AddExpense';
import AddIncome  from '@/pages/AddIncome';
import Reports    from '@/pages/Reports';
import Budget     from '@/pages/Budget';
import Settings   from '@/pages/Settings';
import ManageCategories from '@/pages/ManageCategories';

// ── Auth guard — shows PIN screen if locked ───────────────────
function AuthGuard({ children }) {
  const { isAuthenticated, isPinSet, pinEnabled } = useAuth();

  // If PIN is enabled but not yet set — show setup screen
  if (pinEnabled && !isPinSet) return <PinLock />;

  // If PIN is set but not authenticated — show unlock screen
  if (pinEnabled && isPinSet && !isAuthenticated) return <PinLock />;

  return children;
}

// ── App routes ────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/"                  element={<Dashboard />}        />
        <Route path="/transactions"      element={<Transactions />}     />
        <Route path="/add-expense"       element={<AddExpense />}       />
        <Route path="/add-income"        element={<AddIncome />}        />
        <Route path="/reports"           element={<Reports />}          />
        <Route path="/budget"            element={<Budget />}           />
        <Route path="/settings"          element={<Settings />}         />
        <Route path="/manage-categories" element={<ManageCategories />} />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <AuthGuard>
              <AppRoutes />
            </AuthGuard>
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
