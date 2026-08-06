/**
 * ============================================================
 * Mock Data — used when Google Apps Script is not configured
 * ============================================================
 * Lets you develop and test the full UI without a backend.
 * Replace VITE_GOOGLE_SCRIPT_URL in .env to switch to real data.
 * ============================================================
 */

import { format, subDays, startOfMonth } from 'date-fns';

// ── Helpers ───────────────────────────────────────────────────
const today = format(new Date(), 'yyyy-MM-dd');
const thisMonth = format(new Date(), 'yyyy-MM');
const uuid = () => Math.random().toString(36).substring(2, 11);

// In-memory stores (reset on page reload)
let mockExpenses = [
  { id: uuid(), date: today,                     amount: 250,  category: 'Food',          payment: 'UPI',         remarks: 'Lunch',    notes: 'Biryani from Zomato', createdAt: new Date().toISOString() },
  { id: uuid(), date: today,                     amount: 800,  category: 'Fuel',          payment: 'Credit Card', remarks: 'Tank full', notes: '',                   createdAt: new Date().toISOString() },
  { id: uuid(), date: today,                     amount: 1200, category: 'Shopping',      payment: 'UPI',         remarks: 'Clothes',  notes: 'Amazon order',        createdAt: new Date().toISOString() },
  { id: uuid(), date: format(subDays(new Date(), 1), 'yyyy-MM-dd'), amount: 500,  category: 'Grocery',       payment: 'Cash',        remarks: 'Vegetables', notes: '',              createdAt: new Date().toISOString() },
  { id: uuid(), date: format(subDays(new Date(), 1), 'yyyy-MM-dd'), amount: 1800, category: 'Bills',         payment: 'Bank Transfer', remarks: 'Electricity', notes: 'March bill',  createdAt: new Date().toISOString() },
  { id: uuid(), date: format(subDays(new Date(), 2), 'yyyy-MM-dd'), amount: 350,  category: 'Food',          payment: 'UPI',         remarks: 'Dinner',   notes: '',               createdAt: new Date().toISOString() },
  { id: uuid(), date: format(subDays(new Date(), 3), 'yyyy-MM-dd'), amount: 2500, category: 'Shopping',      payment: 'Credit Card', remarks: 'Shoes',    notes: '',               createdAt: new Date().toISOString() },
  { id: uuid(), date: format(subDays(new Date(), 5), 'yyyy-MM-dd'), amount: 800,  category: 'Entertainment', payment: 'UPI',         remarks: 'Movie',    notes: 'IMAX show',       createdAt: new Date().toISOString() },
  { id: uuid(), date: format(subDays(new Date(), 7), 'yyyy-MM-dd'), amount: 450,  category: 'Medical',       payment: 'Cash',        remarks: 'Medicine', notes: '',               createdAt: new Date().toISOString() },
  { id: uuid(), date: format(subDays(new Date(), 10), 'yyyy-MM-dd'), amount: 3200, category: 'Travel',       payment: 'Credit Card', remarks: 'Train',    notes: 'Mumbai-Pune',     createdAt: new Date().toISOString() },
];

let mockIncome = [
  { id: uuid(), date: format(new Date(), 'yyyy-MM-01'), amount: 75000, source: 'Salary',    remarks: 'Monthly salary', notes: 'After TDS',  createdAt: new Date().toISOString() },
  { id: uuid(), date: format(subDays(new Date(), 5), 'yyyy-MM-dd'), amount: 5000, source: 'Freelance', remarks: 'Logo design', notes: '', createdAt: new Date().toISOString() },
];

let mockCategories = [
  { id: '1', type: 'Category',      name: 'Food',          icon: 'Utensils',      color: '#f43f5e', active: true, createdAt: new Date().toISOString() },
  { id: '2', type: 'Category',      name: 'Fuel',          icon: 'Fuel',          color: '#f59e0b', active: true, createdAt: new Date().toISOString() },
  { id: '3', type: 'Category',      name: 'Grocery',       icon: 'ShoppingCart',  color: '#10b981', active: true, createdAt: new Date().toISOString() },
  { id: '4', type: 'Category',      name: 'Shopping',      icon: 'ShoppingBag',   color: '#8b5cf6', active: true, createdAt: new Date().toISOString() },
  { id: '5', type: 'Category',      name: 'Bills',         icon: 'Receipt',       color: '#3b82f6', active: true, createdAt: new Date().toISOString() },
  { id: '6', type: 'Category',      name: 'Medical',       icon: 'Heart',         color: '#ef4444', active: true, createdAt: new Date().toISOString() },
  { id: '7', type: 'Category',      name: 'Travel',        icon: 'Plane',         color: '#06b6d4', active: true, createdAt: new Date().toISOString() },
  { id: '8', type: 'Category',      name: 'Entertainment', icon: 'Music',         color: '#ec4899', active: true, createdAt: new Date().toISOString() },
  { id: '9', type: 'Category',      name: 'Salary',        icon: 'Banknote',      color: '#22c55e', active: true, createdAt: new Date().toISOString() },
  { id: '10',type: 'Category',      name: 'Others',        icon: 'MoreHorizontal',color: '#94a3b8', active: true, createdAt: new Date().toISOString() },
  { id: '11',type: 'PaymentMethod', name: 'Cash',          icon: 'Wallet',        color: '#22c55e', active: true, createdAt: new Date().toISOString() },
  { id: '12',type: 'PaymentMethod', name: 'UPI',           icon: 'Smartphone',    color: '#7152f3', active: true, createdAt: new Date().toISOString() },
  { id: '13',type: 'PaymentMethod', name: 'Credit Card',   icon: 'CreditCard',    color: '#3b82f6', active: true, createdAt: new Date().toISOString() },
  { id: '14',type: 'PaymentMethod', name: 'Debit Card',    icon: 'CreditCard',    color: '#0ea5e9', active: true, createdAt: new Date().toISOString() },
  { id: '15',type: 'PaymentMethod', name: 'Bank Transfer', icon: 'Building2',     color: '#6366f1', active: true, createdAt: new Date().toISOString() },
];

let mockSettings = {
  currency: 'INR',
  currencySymbol: '₹',
  monthlyBudget: '25000',
  userName: 'User',
  theme: 'light',
};

// ── Mock Handlers ──────────────────────────────────────────────
export const mockData = {

  // ── Expenses ──
  getExpenses(params = {}) {
    let data = [...mockExpenses];
    if (params.month) data = data.filter(r => r.date.startsWith(params.month));
    if (params.category) data = data.filter(r => r.category === params.category);
    if (params.payment)  data = data.filter(r => r.payment  === params.payment);
    if (params.startDate) data = data.filter(r => r.date >= params.startDate);
    if (params.endDate)   data = data.filter(r => r.date <= params.endDate);
    return [...data].sort((a, b) => b.date.localeCompare(a.date));
  },

  addExpense(body) {
    const item = { id: uuid(), ...body, createdAt: new Date().toISOString() };
    mockExpenses.unshift(item);
    return item;
  },

  updateExpense(body) {
    const idx = mockExpenses.findIndex(e => e.id === body.id);
    if (idx > -1) mockExpenses[idx] = { ...mockExpenses[idx], ...body };
    return mockExpenses[idx];
  },

  deleteExpense({ id }) {
    mockExpenses = mockExpenses.filter(e => e.id !== id);
    return { message: 'Deleted', id };
  },

  // ── Income ──
  getIncome(params = {}) {
    let data = [...mockIncome];
    if (params.month) data = data.filter(r => r.date.startsWith(params.month));
    return [...data].sort((a, b) => b.date.localeCompare(a.date));
  },

  addIncome(body) {
    const item = { id: uuid(), ...body, createdAt: new Date().toISOString() };
    mockIncome.unshift(item);
    return item;
  },

  updateIncome(body) {
    const idx = mockIncome.findIndex(e => e.id === body.id);
    if (idx > -1) mockIncome[idx] = { ...mockIncome[idx], ...body };
    return mockIncome[idx];
  },

  deleteIncome({ id }) {
    mockIncome = mockIncome.filter(e => e.id !== id);
    return { message: 'Deleted', id };
  },

  // ── Categories ──
  getCategories(params = {}) {
    let data = mockCategories.filter(c => c.active);
    if (params.type) data = data.filter(c => c.type === params.type);
    return data;
  },

  addCategory(body) {
    const item = { id: uuid(), ...body, active: true, createdAt: new Date().toISOString() };
    mockCategories.push(item);
    return item;
  },

  updateCategory(body) {
    const idx = mockCategories.findIndex(c => c.id === body.id);
    if (idx > -1) mockCategories[idx] = { ...mockCategories[idx], ...body };
    return mockCategories[idx];
  },

  deleteCategory({ id }) {
    const idx = mockCategories.findIndex(c => c.id === id);
    if (idx > -1) mockCategories[idx].active = false;
    return { message: 'Deactivated', id };
  },

  // ── Settings ──
  getSettings: () => ({ ...mockSettings }),

  updateSettings({ key, value }) {
    mockSettings[key] = value;
    return { key, value };
  },

  // ── Summary ──
  getSummary() {
    const totalExpenses = mockExpenses.reduce((s, r) => s + r.amount, 0);
    const totalIncome   = mockIncome.reduce((s, r) => s + r.amount, 0);
    const monthlyExp = mockExpenses
      .filter(r => r.date.startsWith(thisMonth))
      .reduce((s, r) => s + r.amount, 0);
    const monthlyInc = mockIncome
      .filter(r => r.date.startsWith(thisMonth))
      .reduce((s, r) => s + r.amount, 0);
    const todayExp = mockExpenses
      .filter(r => r.date === today)
      .reduce((s, r) => s + r.amount, 0);

    const catTotals = {};
    mockExpenses
      .filter(r => r.date.startsWith(thisMonth))
      .forEach(r => { catTotals[r.category] = (catTotals[r.category] || 0) + r.amount; });
    const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];

    const daysElapsed = new Date().getDate();
    const recent = [
      ...mockExpenses.slice(0, 10).map(r => ({ ...r, type: 'expense' })),
      ...mockIncome.slice(0, 5).map(r => ({ ...r, type: 'income' })),
    ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);

    return {
      totalExpenses,
      totalIncome,
      balance: totalIncome - totalExpenses,
      monthlyExpenses: monthlyExp,
      monthlyIncome: monthlyInc,
      todayExpenses: todayExp,
      topCategory: topCat ? { name: topCat[0], amount: topCat[1] } : null,
      avgDailyExpense: daysElapsed > 0 ? Math.round(monthlyExp / daysElapsed) : 0,
      highestExpense: mockExpenses.reduce((m, r) => r.amount > (m.amount || 0) ? r : m, {}),
      categoryTotals: catTotals,
      recentTransactions: recent,
    };
  },

  // ── Monthly Report ──
  getMonthlyReport({ month = thisMonth } = {}) {
    const exp = mockExpenses.filter(r => r.date.startsWith(month));
    const inc = mockIncome.filter(r => r.date.startsWith(month));

    const byCategory = {};
    exp.forEach(r => { byCategory[r.category] = (byCategory[r.category] || 0) + r.amount; });

    const byPayment = {};
    exp.forEach(r => { byPayment[r.payment] = (byPayment[r.payment] || 0) + r.amount; });

    // Daily trend
    const [year, mo] = month.split('-').map(Number);
    const daysInMonth = new Date(year, mo, 0).getDate();
    const dailyExp = {}, dailyInc = {};
    exp.forEach(r => { const d = r.date.substring(8, 10); dailyExp[d] = (dailyExp[d] || 0) + r.amount; });
    inc.forEach(r => { const d = r.date.substring(8, 10); dailyInc[d] = (dailyInc[d] || 0) + r.amount; });
    const dailyTrend = Array.from({ length: daysInMonth }, (_, i) => {
      const day = String(i + 1).padStart(2, '0');
      return { day: i + 1, date: `${month}-${day}`, expenses: dailyExp[day] || 0, income: dailyInc[day] || 0 };
    });

    return {
      month,
      totalExpenses: exp.reduce((s, r) => s + r.amount, 0),
      totalIncome:   inc.reduce((s, r) => s + r.amount, 0),
      byCategory,
      byPayment,
      dailyTrend,
      transactionCount: exp.length,
    };
  },
};
