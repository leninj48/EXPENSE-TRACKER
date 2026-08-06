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
import { createContext, useCallback, useContext, useEffect, useReducer, useState } from 'react';
import api from '@/services/api';

// ── State shape ───────────────────────────────────────────────
const initialState = {
  summary:         null,
  categories:      [],    // all Category type
  paymentMethods:  [],    // all PaymentMethod type
  remarks:         [],    // all Remark type
  settings:        { currencySymbol: '₹', monthlyBudget: 25000, userName: 'User', theme: 'light' },
  loading:         true,
  error:           null,
  refreshKey:      0,     // increment to trigger data reload
};

// ── Reducer ───────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':   return { ...state, loading: action.payload };
    case 'SET_ERROR':     return { ...state, error: action.payload, loading: false };
    case 'SET_SUMMARY':   return { ...state, summary: action.payload };
    case 'SET_CATEGORIES':
      return {
        ...state,
        categories:     action.payload.filter(c => c.type === 'Category'),
        paymentMethods: action.payload.filter(c => c.type === 'PaymentMethod'),
        remarks:        action.payload.filter(c => c.type === 'Remark'),
      };
    case 'SET_SETTINGS':  return { ...state, settings: { ...state.settings, ...action.payload } };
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
      const [summary, categories, settings] = await Promise.all([
        api.reports.getSummary(),
        api.categories.getAll({ activeOnly: 'false' }), // include inactive for display
        api.settings.getAll(),
      ]);
      dispatch({ type: 'SET_SUMMARY',    payload: summary });
      dispatch({ type: 'SET_CATEGORIES', payload: categories });
      dispatch({ type: 'SET_SETTINGS',   payload: settings });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
    } finally {
      dispatch({ type: 'DONE_LOADING' });
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData, state.refreshKey]);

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
