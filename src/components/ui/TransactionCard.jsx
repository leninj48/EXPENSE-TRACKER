/**
 * TransactionCard — displays a single expense or income row.
 * Used in Dashboard (recent transactions) and Transactions page.
 */
import { useState } from 'react';
import {
  Utensils, Fuel, ShoppingCart, ShoppingBag, Receipt, Heart,
  Plane, Music, Banknote, MoreHorizontal, Tag, Wallet, Smartphone,
  CreditCard, Building2, TrendingUp, Edit3, Trash2
} from 'lucide-react';
import { formatCurrency, smartDate } from '@/utils/formatters';

// ── Icon registry — maps icon name strings to Lucide components ─
export const ICON_MAP = {
  Utensils, Fuel, ShoppingCart, ShoppingBag, Receipt, Heart,
  Plane, Music, Banknote, MoreHorizontal, Tag, Wallet, Smartphone,
  CreditCard, Building2, TrendingUp,
};

export function CategoryIcon({ iconName, size = 18, color = '#7152f3' }) {
  const Icon = ICON_MAP[iconName] || Tag;
  return <Icon size={size} strokeWidth={2} style={{ color }} />;
}

// ── TransactionCard ───────────────────────────────────────────
export default function TransactionCard({ transaction, categories = [], onEdit, onDelete, compact = false }) {
  const { type, amount, category, source, payment, remarks, date, id } = transaction;
  const isExpense = type === 'expense' || !source;

  // Find category metadata (icon + color)
  const catMeta = categories.find(c => c.name === (isExpense ? category : source));
  const iconName = catMeta?.icon  || (isExpense ? 'Tag' : 'TrendingUp');
  const iconColor = catMeta?.color || (isExpense ? '#7152f3' : '#10b981');
  const displayLabel = isExpense ? (category || 'Uncategorized') : (source || 'Income');

  return (
    <div
      className={`
        card flex items-center gap-3 animate-fade-in
        ${compact ? 'py-3' : 'py-4'}
        hover:shadow-card-md transition-all duration-200
        active:scale-[0.99]
      `}
    >
      {/* Icon */}
      <div
        className="flex-shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: `${iconColor}18` }}
      >
        <CategoryIcon iconName={iconName} color={iconColor} size={20} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
            {displayLabel}
          </p>
          <span
            className={`text-sm font-bold tabular flex-shrink-0 ${
              isExpense ? 'amount-expense' : 'amount-income'
            }`}
          >
            {isExpense ? '-' : '+'}
            {formatCurrency(amount)}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {smartDate(date)}
          </span>
          {remarks && (
            <>
              <span className="w-1 h-1 rounded-full bg-surface-300 dark:bg-surface-600 flex-shrink-0" />
              <span className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                {remarks}
              </span>
            </>
          )}
          {payment && isExpense && (
            <>
              <span className="w-1 h-1 rounded-full bg-surface-300 dark:bg-surface-600 flex-shrink-0" />
              <span className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                {payment}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Edit / Delete (shown on hover or always on touch) */}
      {(onEdit || onDelete) && !compact && (
        <div className="flex flex-col gap-1 flex-shrink-0">
          {onEdit && (
            <button
              id={`edit-btn-${id}`}
              onClick={(e) => { e.stopPropagation(); onEdit(transaction); }}
              className="p-2 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-colors"
              aria-label="Edit"
            >
              <Edit3 size={14} className="text-primary-500" />
            </button>
          )}
          {onDelete && (
            <button
              id={`delete-btn-${id}`}
              onClick={(e) => { e.stopPropagation(); onDelete(transaction); }}
              className="p-2 rounded-xl hover:bg-danger-50 dark:hover:bg-danger-950/30 transition-colors"
              aria-label="Delete"
            >
              <Trash2 size={14} className="text-danger-500" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
