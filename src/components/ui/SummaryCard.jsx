/**
 * SummaryCard — dashboard stat card (balance, income, expense, today).
 */
import { TrendingUp, TrendingDown, Wallet, Calendar } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

const CARD_CONFIGS = {
  balance: {
    label:     'Current Balance',
    icon:      Wallet,
    gradient:  'card-primary',
    positive:  true,
  },
  income: {
    label:    'Total Income',
    icon:     TrendingUp,
    gradient: 'card-success',
    positive: true,
  },
  expense: {
    label:    'Total Expense',
    icon:     TrendingDown,
    gradient: 'card-danger',
    positive: false,
  },
  monthly: {
    label:    'This Month',
    icon:     Calendar,
    gradient: 'card-warning',
    positive: false,
  },
};

export default function SummaryCard({ type, amount, subtitle, currencySymbol = '₹' }) {
  const config = CARD_CONFIGS[type] || CARD_CONFIGS.balance;
  const Icon = config.icon;
  const isNegativeBalance = type === 'balance' && amount < 0;

  return (
    <div className={`${config.gradient} animate-fade-in`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
          {config.label}
        </p>
        <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
          <Icon size={16} className="text-white" strokeWidth={2.5} />
        </div>
      </div>

      <p className={`text-2xl font-bold font-display tabular text-white ${
        isNegativeBalance ? 'opacity-80' : ''
      }`}>
        {isNegativeBalance ? '-' : ''}
        {formatCurrency(Math.abs(amount), currencySymbol)}
      </p>

      {subtitle && (
        <p className="text-xs mt-1.5 text-white/60 truncate">{subtitle}</p>
      )}
    </div>
  );
}

// ── Mini stat tile (used in a 2-col grid on dashboard) ────────
export function StatTile({ label, value, icon: Icon, color = '#7152f3', currencySymbol = '₹' }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon size={16} strokeWidth={2} style={{ color }} />
        </div>
        <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-muted)' }}>
          {label}
        </p>
      </div>
      <p className="text-lg font-bold tabular font-display" style={{ color: 'var(--text-primary)' }}>
        {typeof value === 'number' ? formatCurrency(value, currencySymbol) : value}
      </p>
    </div>
  );
}
