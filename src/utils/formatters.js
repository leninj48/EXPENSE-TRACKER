/**
 * formatters.js — currency, date, and number formatters.
 * All display formatting goes through these helpers.
 */
import { format, parseISO, isToday, isYesterday, formatDistanceToNow } from 'date-fns';

// ── Currency ──────────────────────────────────────────────────

/**
 * Format a number as currency.
 * @param {number} amount
 * @param {string} symbol - Default ₹
 * @param {boolean} compact - Use compact notation (1.2K, 1.5L)
 */
export function formatCurrency(amount, symbol = '₹', compact = false) {
  if (amount === null || amount === undefined || isNaN(amount)) return `${symbol}0`;
  const num = parseFloat(amount);

  if (compact) {
    if (Math.abs(num) >= 10_00_000)  return `${symbol}${(num / 10_00_000).toFixed(2)}Cr`;
    if (Math.abs(num) >= 1_00_000)   return `${symbol}${(num / 1_00_000).toFixed(2)}L`;
    if (Math.abs(num) >= 1_000)      return `${symbol}${(num / 1_000).toFixed(1)}K`;
  }

  return new Intl.NumberFormat('en-IN', {
    style:    'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(Math.abs(num))
    .replace('₹', symbol); // swap ₹ with user's preferred symbol
}

/**
 * Format amount with +/- sign for income/expense.
 */
export function formatAmount(amount, type, symbol = '₹') {
  const formatted = formatCurrency(Math.abs(amount), symbol);
  return type === 'income' ? `+${formatted}` : `-${formatted}`;
}

// ── Dates ──────────────────────────────────────────────────────

/**
 * Format a date string or Date object for display.
 * @param {string|Date} date
 * @param {string} fmt - date-fns format string
 */
export function formatDate(date, fmt = 'dd MMM yyyy') {
  if (!date) return '—';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, fmt);
  } catch {
    return String(date);
  }
}

/**
 * Smart date label: "Today", "Yesterday", or "12 Jul 2025".
 */
export function smartDate(date) {
  if (!date) return '—';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (isToday(d))     return 'Today';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'dd MMM yyyy');
  } catch {
    return String(date);
  }
}

/**
 * Relative time: "2 hours ago", "3 days ago".
 */
export function timeAgo(date) {
  if (!date) return '—';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return String(date);
  }
}

/**
 * Format a "YYYY-MM" month string to "August 2025".
 */
export function formatMonth(yyyyMM) {
  if (!yyyyMM) return '';
  const [y, m] = yyyyMM.split('-');
  return format(new Date(parseInt(y), parseInt(m) - 1, 1), 'MMMM yyyy');
}

/**
 * Get current month as "YYYY-MM".
 */
export function currentMonth() {
  return format(new Date(), 'yyyy-MM');
}

/**
 * Get the start and end dates of the current budget cycle for a given date.
 * @param {string|Date} date - The date to check
 * @param {number} startDay - 1-28
 * @returns {{ startDate: string, endDate: string, label: string }} 
 */
export function getBudgetCycle(date, startDay = 1) {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  let year = d.getFullYear();
  let month = d.getMonth();
  const day = d.getDate();

  let cycleStart, cycleEnd;
  
  if (day >= startDay) {
    cycleStart = new Date(year, month, startDay);
    cycleEnd = new Date(year, month + 1, startDay - 1);
  } else {
    cycleStart = new Date(year, month - 1, startDay);
    cycleEnd = new Date(year, month, startDay - 1);
  }

  return {
    startDate: format(cycleStart, 'yyyy-MM-dd'),
    endDate: format(cycleEnd, 'yyyy-MM-dd'),
    label: `${format(cycleStart, 'dd MMM')} - ${format(cycleEnd, 'dd MMM yyyy')}`
  };
}

/**
 * Get today's date as "YYYY-MM-DD".
 */
export function today() {
  return format(new Date(), 'yyyy-MM-dd');
}

// ── Numbers ───────────────────────────────────────────────────

/**
 * Format a number with Indian comma notation (1,00,000).
 */
export function formatNumber(num) {
  return new Intl.NumberFormat('en-IN').format(num || 0);
}

/**
 * Calculate percentage, capped at 100.
 */
export function calcPercentage(value, total) {
  if (!total || total === 0) return 0;
  return Math.min(100, Math.round((value / total) * 100));
}

/**
 * Truncate a string to a max length.
 */
export function truncate(str, max = 30) {
  if (!str) return '';
  return str.length > max ? str.substring(0, max) + '…' : str;
}
