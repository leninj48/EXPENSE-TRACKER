/**
 * UI Primitives — LoadingSpinner, EmptyState, ConfirmDialog, SearchBar, SkeletonCard
 * Import individually as needed.
 */
import { AlertTriangle, Search, Inbox, X, Loader2 } from 'lucide-react';

// ── LoadingSpinner ────────────────────────────────────────────
export function LoadingSpinner({ size = 'md', text = '' }) {
  const sizes = { sm: 16, md: 28, lg: 48 };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <Loader2
        size={sizes[size]}
        className="text-primary-500 animate-spin"
        aria-hidden="true"
      />
      {text && <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>{text}</p>}
    </div>
  );
}

// ── Skeleton Card ─────────────────────────────────────────────
export function SkeletonCard({ lines = 2, className = '' }) {
  return (
    <div className={`card animate-pulse ${className}`}>
      <div className="skeleton h-4 w-2/3 mb-3 rounded-lg" />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton h-3 rounded-lg mb-2" style={{ width: i === lines - 1 ? '40%' : '100%' }} />
      ))}
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────
export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', subtitle = '', action }) {
  return (
    <div className="empty-state animate-fade-in">
      <div className="w-20 h-20 rounded-3xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-5 shadow-inner">
        <Icon size={36} className="text-primary-400 opacity-70" strokeWidth={1.5} />
      </div>
      <p className="text-base font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</p>
      {subtitle && <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
      {action && (
        <button onClick={action.onClick} className="btn-primary btn-md">
          {action.label}
        </button>
      )}
    </div>
  );
}

// ── ConfirmDialog ─────────────────────────────────────────────
export function ConfirmDialog({ isOpen, title, message, confirmText = 'Delete', onConfirm, onCancel, variant = 'danger' }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal-content max-w-sm mx-4" onClick={e => e.stopPropagation()}>
        {/* Icon */}
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 mx-auto ${
          variant === 'danger'
            ? 'bg-danger-100 dark:bg-danger-950/30'
            : 'bg-warning-100 dark:bg-warning-950/30'
        }`}>
          <AlertTriangle
            size={28}
            className={variant === 'danger' ? 'text-danger-500' : 'text-warning-500'}
            strokeWidth={2}
          />
        </div>

        <h2 id="confirm-title" className="text-lg font-bold text-center mb-2" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h2>
        <p className="text-sm text-center mb-6" style={{ color: 'var(--text-secondary)' }}>
          {message}
        </p>

        <div className="flex gap-3">
          <button id="confirm-cancel-btn" onClick={onCancel} className="btn-outline btn-md flex-1">
            Cancel
          </button>
          <button
            id="confirm-action-btn"
            onClick={onConfirm}
            className={`btn btn-md flex-1 ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── SearchBar ─────────────────────────────────────────────────
export function SearchBar({ value, onChange, placeholder = 'Search...', id = 'search-input' }) {
  return (
    <div className="relative">
      <Search
        size={16}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: 'var(--text-muted)' }}
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="input pl-10 pr-10"
        autoComplete="off"
      />
      {value && (
        <button
          id="search-clear-btn"
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-surface-200 dark:hover:bg-surface-700"
          aria-label="Clear search"
        >
          <X size={14} style={{ color: 'var(--text-muted)' }} />
        </button>
      )}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────
export function CategoryBadge({ name, color, icon }) {
  return (
    <span
      className="badge"
      style={{
        backgroundColor: color ? `${color}20` : undefined,
        color: color || 'var(--text-secondary)',
        border: `1px solid ${color ? `${color}40` : 'var(--border-color)'}`,
      }}
    >
      {name}
    </span>
  );
}

// ── Toast notification (lightweight, no library) ──────────────
let toastTimeout;
export function showToast(message, type = 'success') {
  clearTimeout(toastTimeout);
  const existing = document.getElementById('et-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'et-toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: calc(5rem + env(safe-area-inset-bottom));
    left: 50%; transform: translateX(-50%);
    background: ${type === 'error' ? '#f43f5e' : type === 'warning' ? '#f59e0b' : '#7152f3'};
    color: white; padding: 0.75rem 1.25rem; border-radius: 100px;
    font-size: 0.875rem; font-weight: 600; z-index: 9999;
    box-shadow: 0 6px 24px rgba(0,0,0,0.2); white-space: nowrap;
    animation: fadeIn 0.2s ease-out;
    max-width: calc(100vw - 2rem);
  `;
  document.body.appendChild(toast);
  toastTimeout = setTimeout(() => toast.remove(), 3000);
}
