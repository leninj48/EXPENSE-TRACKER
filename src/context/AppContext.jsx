/**
 * AppContext — global application state.
 *
 * Manages:
 * - Summary data (balance, totals)
 * - Categories cache (fetched once, shared everywhere)
 * - Settings (currency, budget, userName)
 * - Loading / error states
 * - Refresh trigger so any component can signal a data reload
 */
import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import api from '@/services/api';
import { getBudgetCycle, today } from '@/utils/formatters';

// ── State shape ───────────────────────────────────────────────
const initialState = {
  summary:         null,
  expenses:        [],
  income:          [],
  categories:      [],    // all Category type
  paymentMethods:  [],    // all PaymentMethod type
  remarks:         [],    // all Remark type
  settings:        { currencySymbol: '₹', monthlyBudget: 25000, userName: 'User', theme: 'light', budgetStartDate: 1 },
  loading:         true,
  error:           null,
  refreshKey:      0,     // increment to trigger data reload
};

// ── Local Summary Calculation ─────────────────────────────────
function computeSummary(expenses, income, settings) {
  const startDay = parseInt(settings.budgetStartDate || 1, 10);
  const cycle = getBudgetCycle(new Date(), startDay);
  const t = today();

  let totalExpenses = 0, totalIncome = 0;
  let monthlyExpenses = 0, monthlyIncome = 0;
  let todayExpenses = 0;
  const categoryTotals = {};
  let highestExpense = {};

  expenses.forEach(r => {
    const amt = parseFloat(r.amount) || 0;
    totalExpenses += amt;
    
    if (r.date === t) todayExpenses += amt;
    if (r.date >= cycle.startDate && r.date <= cycle.endDate) {
      monthlyExpenses += amt;
      categoryTotals[r.category] = (categoryTotals[r.category] || 0) + amt;
    }
    if (amt > (highestExpense.amount || 0)) {
      highestExpense = { ...r, amount: amt };
    }
  });

  income.forEach(r => {
    const amt = parseFloat(r.amount) || 0;
    totalIncome += amt;
    if (r.date >= cycle.startDate && r.date <= cycle.endDate) {
      monthlyIncome += amt;
    }
  });

  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0] || null;

  const d1 = new Date(cycle.startDate);
  const d2 = new Date();
  const daysInCycleSoFar = Math.max(1, Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)));
  const avgDailyExpense = monthlyExpenses / daysInCycleSoFar;

  const recentExpenses = expenses.slice(0, 10).map(r => ({ ...r, type: 'expense' }));
  const recentIncome   = income.slice(0, 5).map(r => ({ ...r, type: 'income' }));
  const recentTransactions = [...recentExpenses, ...recentIncome]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 15);

  return {
    totalExpenses, totalIncome, balance: totalIncome - totalExpenses,
    monthlyExpenses, monthlyIncome, todayExpenses,
    topCategory: topCategory ? { name: topCategory[0], amount: topCategory[1] } : null,
    avgDailyExpense: Math.round(avgDailyExpense * 100) / 100,
    highestExpense, categoryTotals, recentTransactions,
    generatedAt: new Date().toISOString(),
    cycle
  };
}

// ── Reducer ───────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':   return { ...state, loading: action.payload };
    case 'SET_ERROR':     return { ...state, error: action.payload, loading: false };
    case 'SET_DATA': {
      const { expenses, income, categories, settings } = action.payload;
      const summary = computeSummary(expenses, income, settings);
      return {
        ...state, expenses, income,
        categories:     categories.filter(c => c.type === 'Category'),
        paymentMethods: categories.filter(c => c.type === 'PaymentMethod'),
        remarks:        categories.filter(c => c.type === 'Remark'),
        settings, summary
      };
    }
    case 'SET_SETTINGS': {
      const newSettings = { ...state.settings, ...action.payload };
      const summary = computeSummary(state.expenses, state.income, newSettings);
      return { ...state, settings: newSettings, summary };
    }
    case 'REFRESH':       return { ...state, refreshKey: state.refreshKey + 1 };
    case 'DONE_LOADING':  return { ...state, loading: false };
    default:              return state;
  }
}

// ── Context ───────────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // ── Load all app data on mount / refresh ──────────────────
  const loadData = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const [expenses, income, categories, settings] = await Promise.all([
        api.expenses.getAll(),
        api.income.getAll(),
        api.categories.getAll({ activeOnly: 'false' }),
        api.settings.getAll(),
      ]);
      dispatch({ type: 'SET_DATA', payload: { expenses, income, categories, settings } });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
    } finally {
      dispatch({ type: 'DONE_LOADING' });
    }
  }, []);

  useEffect(() => {
    loadData();
    // Listen for background sync completions
    window.addEventListener('app-sync-complete', loadData);
    return () => window.removeEventListener('app-sync-complete', loadData);
  }, [loadData, state.refreshKey]);

  // ── Expose helpers ────────────────────────────────────────
  const refresh     = useCallback(() => dispatch({ type: 'REFRESH' }),    []);
  const setSettings = useCallback((s) => dispatch({ type: 'SET_SETTINGS', payload: s }), []);

  return (
    <AppContext.Provider value={{ ...state, refresh, setSettings, loadData }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
