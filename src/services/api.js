/**
 * ============================================================
 * API Service Layer — api.js
 * ============================================================
 * All communication with the backend goes through this file.
 * To swap backends (Firebase, Node.js, etc.), only change this
 * file — no components need to be touched.
 *
 * Uses Google Apps Script as the backend. All requests are
 * GET (for reads) or POST (for writes) because Apps Script
 * doesn't support PUT/DELETE from browsers directly (CORS).
 * ============================================================
 */

const BASE_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || '';

// ── Offline Sync Helpers ────────────────────────────────────────

const CACHE_PREFIX = 'expense_tracker_cache_';
const SYNC_QUEUE_KEY = 'expense_tracker_sync_queue';

function getCache(action) {
  try { return JSON.parse(localStorage.getItem(CACHE_PREFIX + action)); } catch { return null; }
}
function setCache(action, data) {
  localStorage.setItem(CACHE_PREFIX + action, JSON.stringify(data));
}
export function getSyncQueue() {
  try { return JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY)) || []; } catch { return []; }
}
function setSyncQueue(queue) {
  localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
  window.dispatchEvent(new CustomEvent('app-sync-queue-updated'));
}

/**
 * Make a GET request to the Apps Script API, with offline caching.
 */
async function get(action, params = {}) {
  const url = new URL(BASE_URL);
  url.searchParams.set('action', action);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, v);
    }
  });

  if (!navigator.onLine) {
    const cached = getCache(action);
    if (cached) return cached;
    throw new Error('Offline: No cached data available');
  }

  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Unknown API error');
    
    setCache(action, json.data);
    return json.data;
  } catch (err) {
    const cached = getCache(action);
    if (cached) return cached;
    throw err;
  }
}

/**
 * Make a POST request. If offline, queues the request and returns optimistically.
 */
async function post(action, body = {}) {
  const payload = { action, ...body };
  
  if (!navigator.onLine) {
    const queue = getSyncQueue();
    queue.push(payload);
    setSyncQueue(queue);
    return { ...body, id: body.id || 'temp-' + Date.now(), createdAt: new Date().toISOString() };
  }

  try {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Unknown API error');
    
    return json.data;
  } catch (err) {
    // If fetch fails due to network/CORS, queue it
    const queue = getSyncQueue();
    queue.push(payload);
    setSyncQueue(queue);
    return { ...body, id: body.id || 'temp-' + Date.now(), createdAt: new Date().toISOString() };
  }
}

/**
 * Sync the offline queue when back online.
 */
export async function syncOfflineQueue() {
  if (!navigator.onLine) return;
  const queue = getSyncQueue();
  if (queue.length === 0) return;
  
  let successful = 0;
  for (const payload of queue) {
    try {
      const res = await fetch(BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) successful++;
      else break;
    } catch (e) {
      break; // Stop syncing on network error
    }
  }
  
  if (successful > 0) {
    setSyncQueue(queue.slice(successful));
    window.dispatchEvent(new CustomEvent('app-sync-complete'));
  }
}

window.addEventListener('online', syncOfflineQueue);

// ── MOCK MODE — used when VITE_GOOGLE_SCRIPT_URL is not set ──
// Returns reasonable defaults so the UI is fully testable
// before the backend is wired up.
const MOCK_ENABLED = !BASE_URL || BASE_URL.includes('YOUR_SCRIPT_ID');

import { mockData } from './mockData.js';

async function mockGet(action, params = {}) {
  // Simulate network latency
  await new Promise(r => setTimeout(r, 300 + Math.random() * 400));
  return mockData[action] ? mockData[action](params) : null;
}

async function mockPost(action, body = {}) {
  await new Promise(r => setTimeout(r, 300 + Math.random() * 300));
  return mockData[action] ? mockData[action](body) : { message: 'ok' };
}

const apiGet  = MOCK_ENABLED ? mockGet  : get;
const apiPost = MOCK_ENABLED ? mockPost : post;

// ════════════════════════════════════════════════════════════
// EXPENSES
// ════════════════════════════════════════════════════════════

export const expensesApi = {
  /**
   * Fetch all expenses, optionally filtered.
   * @param {{ month?: string, category?: string, payment?: string,
   *           startDate?: string, endDate?: string }} filters
   */
  getAll: (filters = {}) => apiGet('getExpenses', filters),

  /** Add a new expense. */
  add: (data) => apiPost('addExpense', data),

  /** Update an existing expense. */
  update: (data) => apiPost('updateExpense', data),

  /** Delete an expense by ID. */
  delete: (id) => apiPost('deleteExpense', { id }),
};

// ════════════════════════════════════════════════════════════
// INCOME
// ════════════════════════════════════════════════════════════

export const incomeApi = {
  /** Fetch all income entries. */
  getAll: (filters = {}) => apiGet('getIncome', filters),

  /** Add income. */
  add: (data) => apiPost('addIncome', data),

  /** Update income. */
  update: (data) => apiPost('updateIncome', data),

  /** Delete income by ID. */
  delete: (id) => apiPost('deleteIncome', { id }),
};

// ════════════════════════════════════════════════════════════
// CATEGORIES (+ Payment Methods + Remarks)
// ════════════════════════════════════════════════════════════

export const categoriesApi = {
  /**
   * Fetch all active categories.
   * @param {{ type?: 'Category'|'PaymentMethod'|'Remark', activeOnly?: string }} params
   */
  getAll: (params = {}) => apiGet('getCategories', params),

  /** Add a new category / payment method / remark. */
  add: (data) => apiPost('addCategory', data),

  /** Update/rename a category. */
  update: (data) => apiPost('updateCategory', data),

  /**
   * Soft-delete a category (sets Active = false).
   * Old transactions referencing it will still display.
   */
  delete: (id) => apiPost('deleteCategory', { id }),
};

// ════════════════════════════════════════════════════════════
// SUMMARY & REPORTS
// ════════════════════════════════════════════════════════════

export const reportsApi = {
  /** Get dashboard summary (balance, monthly totals, recent transactions). */
  getSummary: () => apiGet('getSummary'),

  /**
   * Get detailed monthly report for charts.
   * @param {string} month - "YYYY-MM"
   */
  getMonthlyReport: (month) => apiGet('getMonthlyReport', { month }),
};

// ════════════════════════════════════════════════════════════
// SETTINGS
// ════════════════════════════════════════════════════════════

export const settingsApi = {
  getAll: () => apiGet('getSettings'),
  update: (key, value) => apiPost('updateSettings', { key, value }),
};

// ════════════════════════════════════════════════════════════
// SETUP
// ════════════════════════════════════════════════════════════

export const setupApi = {
  /** Run once to create sheet headers and seed default data. */
  setupSheets: () => apiGet('setupSheets'),
};

// ── Named exports for convenience ─────────────────────────────
export const api = {
  expenses:   expensesApi,
  income:     incomeApi,
  categories: categoriesApi,
  reports:    reportsApi,
  settings:   settingsApi,
  setup:      setupApi,
  isMockMode: MOCK_ENABLED,
};

export default api;
