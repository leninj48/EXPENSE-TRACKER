/**
 * ============================================================
 * Expense Tracker — Google Apps Script REST API
 * ============================================================
 * Deploy as: Extensions → Apps Script → Deploy → Web App
 *   - Execute as: Me
 *   - Who has access: Anyone
 * Copy the Web App URL to your .env as VITE_GOOGLE_SCRIPT_URL
 * ============================================================
 *
 * SHEET SETUP:
 *   Sheet 1: "Expenses"  — ID,Date,Amount,Category,Payment,Remarks,Notes,CreatedAt
 *   Sheet 2: "Income"    — ID,Date,Amount,Source,Remarks,Notes,CreatedAt
 *   Sheet 3: "Categories"— ID,Type,Name,Icon,Color,Active,CreatedAt
 *   Sheet 4: "Settings"  — Key,Value
 * ============================================================
 */

// ── Sheet Names (change if yours differ) ──────────────────────
const SHEET_EXPENSES   = 'Expenses';
const SHEET_INCOME     = 'Income';
const SHEET_CATEGORIES = 'Categories';
const SHEET_SETTINGS   = 'Settings';

// ── CORS helper — allows requests from any origin ─────────────
function setCORSHeaders(output) {
  return output
    .setHeader('Access-Control-Allow-Origin', '*')
    .setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    .setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// ── Main GET handler ──────────────────────────────────────────
function doGet(e) {
  const action = e.parameter.action || '';
  let result;
  try {
    switch (action) {
      case 'getExpenses':       result = getExpenses(e.parameter);     break;
      case 'deleteExpense':     result = deleteExpense(e.parameter);   break;
      case 'getIncome':         result = getIncome(e.parameter);       break;
      case 'getCategories':     result = getCategories(e.parameter);   break;
      case 'deleteCategory':    result = deleteCategory(e.parameter);  break;
      case 'getSummary':        result = getSummary();                  break;
      case 'getMonthlyReport':  result = getMonthlyReport(e.parameter);break;
      case 'getSettings':       result = getSettings();                 break;
      case 'setupSheets':       result = setupSheets();                 break;
      default:
        result = error('Unknown action: ' + action, 400);
    }
  } catch (err) {
    result = error('Server error: ' + err.message, 500);
  }
  const output = ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
  return setCORSHeaders(output);
}

// ── Main POST handler ─────────────────────────────────────────
function doPost(e) {
  let body = {};
  try {
    body = JSON.parse(e.postData.contents || '{}');
  } catch (_) {
    body = {};
  }
  const action = body.action || e.parameter.action || '';
  let result;
  try {
    switch (action) {
      case 'addExpense':      result = addExpense(body);      break;
      case 'updateExpense':   result = updateExpense(body);   break;
      case 'deleteExpense':   result = deleteExpense(body);   break;
      case 'addIncome':       result = addIncome(body);       break;
      case 'updateIncome':    result = updateIncome(body);    break;
      case 'deleteIncome':    result = deleteIncome(body);    break;
      case 'addCategory':     result = addCategory(body);     break;
      case 'updateCategory':  result = updateCategory(body);  break;
      case 'deleteCategory':  result = deleteCategory(body);  break;
      case 'updateSettings':  result = updateSettings(body);  break;
      default:
        result = error('Unknown action: ' + action, 400);
    }
  } catch (err) {
    result = error('Server error: ' + err.message, 500);
  }
  const output = ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
  return setCORSHeaders(output);
}

// ── Preflight OPTIONS (browsers send this before POST) ────────
function doOptions(e) {
  const output = ContentService.createTextOutput('').setMimeType(ContentService.MimeType.TEXT);
  return setCORSHeaders(output);
}

// ════════════════════════════════════════════════════════════
// HELPER UTILITIES
// ════════════════════════════════════════════════════════════

function getSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error('Sheet "' + name + '" not found. Run setupSheets first.');
  return sheet;
}

function generateId() {
  return Utilities.getUuid();
}

function nowISO() {
  return new Date().toISOString();
}

function ok(data) {
  return { success: true, data: data };
}

function error(message, code) {
  return { success: false, error: message, code: code || 400 };
}

/** Convert a sheet's rows (skipping header) to an array of objects. */
function sheetToObjects(sheet, headers) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return []; // Only header
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i] !== '' ? row[i] : null; });
    return obj;
  });
}

/** Find the 1-based row number of a row with matching ID (column 0). */
function findRowById(sheet, id) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) return i + 1; // 1-indexed
  }
  return -1;
}

// ════════════════════════════════════════════════════════════
// SHEET SETUP — Run once to create headers & seed data
// ════════════════════════════════════════════════════════════

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // ── Expenses Sheet ──
  let expSheet = ss.getSheetByName(SHEET_EXPENSES);
  if (!expSheet) expSheet = ss.insertSheet(SHEET_EXPENSES);
  if (expSheet.getLastRow() === 0) {
    expSheet.appendRow(['ID', 'Date', 'Amount', 'Category', 'Payment', 'Remarks', 'Notes', 'CreatedAt']);
  }

  // ── Income Sheet ──
  let incSheet = ss.getSheetByName(SHEET_INCOME);
  if (!incSheet) incSheet = ss.insertSheet(SHEET_INCOME);
  if (incSheet.getLastRow() === 0) {
    incSheet.appendRow(['ID', 'Date', 'Amount', 'Source', 'Remarks', 'Notes', 'CreatedAt']);
  }

  // ── Categories Sheet ──
  let catSheet = ss.getSheetByName(SHEET_CATEGORIES);
  if (!catSheet) catSheet = ss.insertSheet(SHEET_CATEGORIES);
  if (catSheet.getLastRow() === 0) {
    catSheet.appendRow(['ID', 'Type', 'Name', 'Icon', 'Color', 'Active', 'CreatedAt']);
    // Seed default categories
    const now = nowISO();
    const defaultCategories = [
      [generateId(), 'Category', 'Food',          'Utensils',      '#f43f5e', true, now],
      [generateId(), 'Category', 'Fuel',           'Fuel',          '#f59e0b', true, now],
      [generateId(), 'Category', 'Grocery',        'ShoppingCart',  '#10b981', true, now],
      [generateId(), 'Category', 'Shopping',       'ShoppingBag',   '#8b5cf6', true, now],
      [generateId(), 'Category', 'Bills',          'Receipt',       '#3b82f6', true, now],
      [generateId(), 'Category', 'Medical',        'Heart',         '#ef4444', true, now],
      [generateId(), 'Category', 'Travel',         'Plane',         '#06b6d4', true, now],
      [generateId(), 'Category', 'Entertainment',  'Music',         '#ec4899', true, now],
      [generateId(), 'Category', 'Salary',         'Banknote',      '#22c55e', true, now],
      [generateId(), 'Category', 'Others',         'MoreHorizontal','#94a3b8', true, now],
    ];
    const defaultPayments = [
      [generateId(), 'PaymentMethod', 'Cash',          'Wallet',       '#22c55e', true, now],
      [generateId(), 'PaymentMethod', 'UPI',           'Smartphone',   '#7152f3', true, now],
      [generateId(), 'PaymentMethod', 'Credit Card',   'CreditCard',   '#3b82f6', true, now],
      [generateId(), 'PaymentMethod', 'Debit Card',    'CreditCard',   '#0ea5e9', true, now],
      [generateId(), 'PaymentMethod', 'Bank Transfer', 'Building2',    '#6366f1', true, now],
    ];
    defaultCategories.concat(defaultPayments).forEach(row => catSheet.appendRow(row));
  }

  // ── Settings Sheet ──
  let setSheet = ss.getSheetByName(SHEET_SETTINGS);
  if (!setSheet) setSheet = ss.insertSheet(SHEET_SETTINGS);
  if (setSheet.getLastRow() === 0) {
    setSheet.appendRow(['Key', 'Value']);
    const defaults = [
      ['currency',        'INR'],
      ['currencySymbol',  '₹'],
      ['monthlyBudget',   '25000'],
      ['userName',        'User'],
      ['theme',           'light'],
    ];
    defaults.forEach(row => setSheet.appendRow(row));
  }

  return ok({ message: 'Sheets initialized successfully' });
}

// ════════════════════════════════════════════════════════════
// EXPENSES CRUD
// ════════════════════════════════════════════════════════════

const EXPENSE_HEADERS = ['id', 'date', 'amount', 'category', 'payment', 'remarks', 'notes', 'createdAt'];

function getExpenses(params) {
  const sheet = getSheet(SHEET_EXPENSES);
  let rows = sheetToObjects(sheet, EXPENSE_HEADERS);

  // Optional filters
  if (params && params.month) {
    // month = "YYYY-MM"
    rows = rows.filter(r => r.date && String(r.date).startsWith(params.month));
  }
  if (params && params.category) {
    rows = rows.filter(r => r.category === params.category);
  }
  if (params && params.payment) {
    rows = rows.filter(r => r.payment === params.payment);
  }
  if (params && params.startDate && params.endDate) {
    rows = rows.filter(r => r.date >= params.startDate && r.date <= params.endDate);
  }

  // Sort by date descending (newest first)
  rows.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  return ok(rows);
}

function addExpense(body) {
  const { date, amount, category, payment, remarks, notes } = body;
  if (!date || !amount || !category) {
    return error('date, amount, and category are required', 400);
  }
  const amt = parseFloat(amount);
  if (isNaN(amt) || amt <= 0) return error('amount must be a positive number', 400);

  const sheet = getSheet(SHEET_EXPENSES);
  const id = generateId();
  const now = nowISO();
  sheet.appendRow([id, date, amt, category, payment || '', remarks || '', notes || '', now]);
  return ok({ id, date, amount: amt, category, payment, remarks, notes, createdAt: now });
}

function updateExpense(body) {
  const { id, date, amount, category, payment, remarks, notes } = body;
  if (!id) return error('id is required', 400);

  const sheet = getSheet(SHEET_EXPENSES);
  const rowNum = findRowById(sheet, id);
  if (rowNum === -1) return error('Expense not found', 404);

  const amt = parseFloat(amount);
  if (isNaN(amt) || amt <= 0) return error('amount must be a positive number', 400);

  // Update the row (columns A-H = 1-8)
  sheet.getRange(rowNum, 1, 1, 8).setValues([
    [id, date, amt, category, payment || '', remarks || '', notes || '',
     sheet.getRange(rowNum, 8).getValue()] // preserve original createdAt
  ]);
  return ok({ id, date, amount: amt, category, payment, remarks, notes });
}

function deleteExpense(params) {
  const id = params.id || params;
  if (!id) return error('id is required', 400);
  const sheet = getSheet(SHEET_EXPENSES);
  const rowNum = findRowById(sheet, id);
  if (rowNum === -1) return error('Expense not found', 404);
  sheet.deleteRow(rowNum);
  return ok({ message: 'Expense deleted', id });
}

// ════════════════════════════════════════════════════════════
// INCOME CRUD
// ════════════════════════════════════════════════════════════

const INCOME_HEADERS = ['id', 'date', 'amount', 'source', 'remarks', 'notes', 'createdAt'];

function getIncome(params) {
  const sheet = getSheet(SHEET_INCOME);
  let rows = sheetToObjects(sheet, INCOME_HEADERS);
  if (params && params.month) {
    rows = rows.filter(r => r.date && String(r.date).startsWith(params.month));
  }
  rows.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return ok(rows);
}

function addIncome(body) {
  const { date, amount, source, remarks, notes } = body;
  if (!date || !amount || !source) {
    return error('date, amount, and source are required', 400);
  }
  const amt = parseFloat(amount);
  if (isNaN(amt) || amt <= 0) return error('amount must be a positive number', 400);

  const sheet = getSheet(SHEET_INCOME);
  const id = generateId();
  const now = nowISO();
  sheet.appendRow([id, date, amt, source, remarks || '', notes || '', now]);
  return ok({ id, date, amount: amt, source, remarks, notes, createdAt: now });
}

function updateIncome(body) {
  const { id, date, amount, source, remarks, notes } = body;
  if (!id) return error('id is required', 400);
  const sheet = getSheet(SHEET_INCOME);
  const rowNum = findRowById(sheet, id);
  if (rowNum === -1) return error('Income not found', 404);

  const amt = parseFloat(amount);
  if (isNaN(amt) || amt <= 0) return error('amount must be a positive number', 400);

  sheet.getRange(rowNum, 1, 1, 7).setValues([
    [id, date, amt, source, remarks || '', notes || '',
     sheet.getRange(rowNum, 7).getValue()]
  ]);
  return ok({ id, date, amount: amt, source, remarks, notes });
}

function deleteIncome(params) {
  const id = params.id || params;
  if (!id) return error('id is required', 400);
  const sheet = getSheet(SHEET_INCOME);
  const rowNum = findRowById(sheet, id);
  if (rowNum === -1) return error('Income not found', 404);
  sheet.deleteRow(rowNum);
  return ok({ message: 'Income deleted', id });
}

// ════════════════════════════════════════════════════════════
// CATEGORIES CRUD (Categories + PaymentMethods + Remarks)
// ════════════════════════════════════════════════════════════

const CAT_HEADERS = ['id', 'type', 'name', 'icon', 'color', 'active', 'createdAt'];

function getCategories(params) {
  const sheet = getSheet(SHEET_CATEGORIES);
  let rows = sheetToObjects(sheet, CAT_HEADERS);

  // Convert Active column (may be string "TRUE"/"FALSE" or boolean)
  rows = rows.map(r => ({
    ...r,
    active: r.active === true || r.active === 'TRUE' || r.active === 'true',
  }));

  // Filter by type if requested
  if (params && params.type) {
    rows = rows.filter(r => r.type === params.type);
  }
  // By default return only active
  if (!params || params.activeOnly !== 'false') {
    rows = rows.filter(r => r.active);
  }

  return ok(rows);
}

function addCategory(body) {
  const { type, name, icon, color } = body;
  if (!type || !name) return error('type and name are required', 400);
  const validTypes = ['Category', 'PaymentMethod', 'Remark'];
  if (!validTypes.includes(type)) return error('type must be Category, PaymentMethod, or Remark', 400);

  const sheet = getSheet(SHEET_CATEGORIES);
  // Check for duplicate name+type
  const existing = sheetToObjects(sheet, CAT_HEADERS);
  const dup = existing.find(r =>
    r.name.toLowerCase() === name.toLowerCase() &&
    r.type === type &&
    (r.active === true || r.active === 'TRUE')
  );
  if (dup) return error('A ' + type + ' named "' + name + '" already exists', 409);

  const id = generateId();
  const now = nowISO();
  sheet.appendRow([id, type, name, icon || 'Tag', color || '#7152f3', true, now]);
  return ok({ id, type, name, icon, color, active: true, createdAt: now });
}

function updateCategory(body) {
  const { id, name, icon, color, active } = body;
  if (!id) return error('id is required', 400);

  const sheet = getSheet(SHEET_CATEGORIES);
  const rowNum = findRowById(sheet, id);
  if (rowNum === -1) return error('Category not found', 404);

  const row = sheet.getRange(rowNum, 1, 1, 7).getValues()[0];
  sheet.getRange(rowNum, 1, 1, 7).setValues([[
    row[0],                                          // ID (unchanged)
    row[1],                                          // Type (unchanged)
    name    !== undefined ? name    : row[2],        // Name
    icon    !== undefined ? icon    : row[3],        // Icon
    color   !== undefined ? color   : row[4],        // Color
    active  !== undefined ? active  : row[5],        // Active
    row[6],                                          // CreatedAt (unchanged)
  ]]);
  return ok({ message: 'Category updated', id });
}

function deleteCategory(params) {
  const id = params.id || params;
  if (!id) return error('id is required', 400);
  const sheet = getSheet(SHEET_CATEGORIES);
  const rowNum = findRowById(sheet, id);
  if (rowNum === -1) return error('Category not found', 404);

  // Soft delete — set Active = false instead of deleting the row
  sheet.getRange(rowNum, 6).setValue(false);
  return ok({ message: 'Category deactivated (soft delete)', id });
}

// ════════════════════════════════════════════════════════════
// SETTINGS
// ════════════════════════════════════════════════════════════

function getSettings() {
  const sheet = getSheet(SHEET_SETTINGS);
  const data = sheet.getDataRange().getValues();
  const settings = {};
  data.slice(1).forEach(row => { settings[row[0]] = row[1]; });
  return ok(settings);
}

function updateSettings(body) {
  const { key, value } = body;
  if (!key) return error('key is required', 400);

  const sheet = getSheet(SHEET_SETTINGS);
  const data = sheet.getDataRange().getValues();
  let found = false;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === key) {
      sheet.getRange(i + 1, 2).setValue(value);
      found = true;
      break;
    }
  }
  if (!found) {
    sheet.appendRow([key, value]);
  }
  return ok({ key, value });
}

// ════════════════════════════════════════════════════════════
// SUMMARY (Dashboard calculations)
// ════════════════════════════════════════════════════════════

function getSummary() {
  const expSheet = getSheet(SHEET_EXPENSES);
  const incSheet = getSheet(SHEET_INCOME);

  const expenses = sheetToObjects(expSheet, EXPENSE_HEADERS);
  const income   = sheetToObjects(incSheet, INCOME_HEADERS);

  const today     = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const thisMonth = today.substring(0, 7); // "yyyy-MM"

  // Totals
  const totalExpenses = expenses.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const totalIncome   = income.reduce((s, r)   => s + (parseFloat(r.amount) || 0), 0);
  const balance       = totalIncome - totalExpenses;

  // Monthly
  const monthlyExpenses = expenses
    .filter(r => r.date && String(r.date).startsWith(thisMonth))
    .reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const monthlyIncome = income
    .filter(r => r.date && String(r.date).startsWith(thisMonth))
    .reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);

  // Today
  const todayExpenses = expenses
    .filter(r => String(r.date) === today)
    .reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);

  // Category totals (this month)
  const categoryTotals = {};
  expenses
    .filter(r => r.date && String(r.date).startsWith(thisMonth))
    .forEach(r => {
      categoryTotals[r.category] = (categoryTotals[r.category] || 0) + (parseFloat(r.amount) || 0);
    });
  const topCategory = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])[0] || null;

  // Daily average this month
  const daysInMonth = new Date().getDate(); // days elapsed so far
  const avgDailyExpense = daysInMonth > 0 ? monthlyExpenses / daysInMonth : 0;

  // Highest single expense
  const highestExpense = expenses.reduce((max, r) => {
    const amt = parseFloat(r.amount) || 0;
    return amt > (max.amount || 0) ? { ...r, amount: amt } : max;
  }, {});

  // Recent transactions (last 10, expenses + income merged)
  const recentExpenses = expenses.slice(0, 10).map(r => ({ ...r, type: 'expense' }));
  const recentIncome   = income.slice(0, 5).map(r => ({ ...r, type: 'income' }));
  const recent = [...recentExpenses, ...recentIncome]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 15);

  return ok({
    totalExpenses,
    totalIncome,
    balance,
    monthlyExpenses,
    monthlyIncome,
    todayExpenses,
    topCategory: topCategory ? { name: topCategory[0], amount: topCategory[1] } : null,
    avgDailyExpense: Math.round(avgDailyExpense * 100) / 100,
    highestExpense,
    categoryTotals,
    recentTransactions: recent,
    generatedAt: nowISO(),
  });
}

// ════════════════════════════════════════════════════════════
// MONTHLY REPORT (for Charts)
// ════════════════════════════════════════════════════════════

function getMonthlyReport(params) {
  const month = params.month || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM');

  const expSheet = getSheet(SHEET_EXPENSES);
  const incSheet = getSheet(SHEET_INCOME);

  const expenses = sheetToObjects(expSheet, EXPENSE_HEADERS)
    .filter(r => r.date && String(r.date).startsWith(month));
  const income = sheetToObjects(incSheet, INCOME_HEADERS)
    .filter(r => r.date && String(r.date).startsWith(month));

  // Category breakdown
  const byCategory = {};
  expenses.forEach(r => {
    byCategory[r.category] = (byCategory[r.category] || 0) + (parseFloat(r.amount) || 0);
  });

  // Payment method breakdown
  const byPayment = {};
  expenses.forEach(r => {
    byPayment[r.payment] = (byPayment[r.payment] || 0) + (parseFloat(r.amount) || 0);
  });

  // Daily trend (all days of month)
  const dailyExpenses = {};
  expenses.forEach(r => {
    const day = String(r.date).substring(8, 10); // DD
    dailyExpenses[day] = (dailyExpenses[day] || 0) + (parseFloat(r.amount) || 0);
  });
  const dailyIncome = {};
  income.forEach(r => {
    const day = String(r.date).substring(8, 10);
    dailyIncome[day] = (dailyIncome[day] || 0) + (parseFloat(r.amount) || 0);
  });

  // Fill in all days of the month
  const daysInMonth = new Date(
    parseInt(month.substring(0, 4)),
    parseInt(month.substring(5, 7)),
    0
  ).getDate();
  const dailyTrend = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const day = String(d).padStart(2, '0');
    dailyTrend.push({
      day: d,
      date: month + '-' + day,
      expenses: dailyExpenses[day] || 0,
      income:   dailyIncome[day]   || 0,
    });
  }

  const totalExpenses = expenses.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const totalIncome   = income.reduce((s, r)   => s + (parseFloat(r.amount) || 0), 0);

  return ok({
    month,
    totalExpenses,
    totalIncome,
    byCategory,
    byPayment,
    dailyTrend,
    transactionCount: expenses.length,
  });
}
