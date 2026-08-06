/**
 * ManageCategories — CRUD for categories, payment methods, and remarks.
 */
import { useState } from 'react';
import { Plus, Edit3, Trash2, Check, X, Tag, Wallet, Banknote } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CategoryIcon } from '@/components/ui/TransactionCard';
import { ConfirmDialog, LoadingSpinner, EmptyState, showToast } from '@/components/ui/index';
import api from '@/services/api';

const TABS = [
  { id: 'Category',      label: 'Categories', icon: Tag    },
  { id: 'PaymentMethod', label: 'Payments',   icon: Wallet },
  { id: 'Remark',        label: 'Remarks',    icon: Banknote },
];

const ICON_OPTIONS = [
  'Utensils','Fuel','ShoppingCart','ShoppingBag','Receipt','Heart',
  'Plane','Music','Banknote','MoreHorizontal','Tag','Wallet',
  'Smartphone','CreditCard','Building2','TrendingUp','Coffee','Home',
  'Zap','Car','Book','Gamepad2','Baby','Gift',
];

const COLOR_PRESETS = [
  '#f43f5e','#f59e0b','#10b981','#3b82f6','#8b5cf6',
  '#ec4899','#06b6d4','#22c55e','#ef4444','#7152f3',
  '#94a3b8','#64748b','#0ea5e9','#6366f1','#14b8a6',
];

export default function ManageCategories() {
  const { categories, paymentMethods, remarks, refresh } = useApp();
  const [activeTab, setActiveTab] = useState('Category');
  const [showForm, setShowForm]   = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [delItem, setDelItem]     = useState(null);
  const [saving, setSaving]       = useState(false);

  const [form, setForm] = useState({ name: '', icon: 'Tag', color: '#7152f3' });

  const itemsByTab = {
    Category:      categories,
    PaymentMethod: paymentMethods,
    Remark:        remarks,
  };
  const items = itemsByTab[activeTab] || [];

  function openAdd() {
    setEditItem(null);
    setForm({ name: '', icon: 'Tag', color: '#7152f3' });
    setShowForm(true);
  }

  function openEdit(item) {
    setEditItem(item);
    setForm({ name: item.name, icon: item.icon || 'Tag', color: item.color || '#7152f3' });
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.name.trim()) { showToast('Name is required', 'warning'); return; }
    setSaving(true);
    try {
      if (editItem) {
        await api.categories.update({ id: editItem.id, ...form });
        showToast('Updated ✓');
      } else {
        await api.categories.add({ type: activeTab, ...form });
        showToast(`${activeTab === 'Category' ? 'Category' : activeTab === 'PaymentMethod' ? 'Payment method' : 'Remark'} added ✓`);
      }
      refresh();
      setShowForm(false);
    } catch (err) {
      showToast(err.message || 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!delItem) return;
    try {
      await api.categories.delete(delItem.id);
      showToast('Deactivated (hidden from dropdowns)');
      setDelItem(null);
      refresh();
    } catch (err) {
      showToast('Failed to delete', 'error');
    }
  }

  return (
    <div className="page-container">

      {/* ── Tabs ── */}
      <div className="flex gap-2 mb-5 p-1 rounded-2xl" style={{ backgroundColor: 'var(--bg-card-2)', border: '1px solid var(--border-color)' }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold
              transition-all duration-200
              ${activeTab === tab.id ? 'bg-primary-500 text-white shadow-primary' : 'text-[var(--text-muted)]'}
            `}
          >
            <tab.icon size={13} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Add button ── */}
      <button
        id="add-category-btn"
        onClick={openAdd}
        className="btn-primary btn-xl mb-5"
      >
        <Plus size={18} /> Add {activeTab === 'PaymentMethod' ? 'Payment Method' : activeTab}
      </button>

      {/* ── List ── */}
      {items.length === 0 ? (
        <EmptyState title={`No ${activeTab}s yet`} subtitle="Tap the button above to add one" />
      ) : (
        <div className="flex flex-col gap-2">
          {items.map(item => (
            <div
              key={item.id}
              className="card flex items-center gap-3 animate-fade-in"
            >
              {/* Icon */}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${item.color || '#7152f3'}20` }}
              >
                <CategoryIcon iconName={item.icon || 'Tag'} color={item.color || '#7152f3'} size={18} />
              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{item.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color || '#7152f3' }} />
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.icon || 'Tag'}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-1 flex-shrink-0">
                <button
                  id={`edit-cat-${item.id}`}
                  onClick={() => openEdit(item)}
                  className="p-2 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-colors"
                  aria-label="Edit"
                >
                  <Edit3 size={15} className="text-primary-500" />
                </button>
                <button
                  id={`del-cat-${item.id}`}
                  onClick={() => setDelItem(item)}
                  className="p-2 rounded-xl hover:bg-danger-50 dark:hover:bg-danger-950/30 transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 size={15} className="text-danger-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Add/Edit form modal ── */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-5" style={{ color: 'var(--text-primary)' }}>
              {editItem ? 'Edit' : 'Add'} {activeTab === 'PaymentMethod' ? 'Payment Method' : activeTab}
            </h2>

            {/* Name */}
            <div className="input-group mb-4">
              <label className="input-label">Name *</label>
              <input
                id="cat-name-input"
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="input"
                placeholder="e.g. Coffee, Transport…"
                maxLength={40}
                autoFocus
              />
            </div>

            {/* Icon picker */}
            {activeTab !== 'Remark' && (
              <div className="mb-4">
                <label className="input-label block mb-2">Icon</label>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto scrollbar-hide">
                  {ICON_OPTIONS.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      id={`icon-opt-${icon}`}
                      onClick={() => setForm(f => ({ ...f, icon }))}
                      className={`
                        w-10 h-10 rounded-xl flex items-center justify-center transition-all
                        ${form.icon === icon ? 'bg-primary-500 text-white scale-110' : 'bg-surface-100 dark:bg-surface-800 text-[var(--text-secondary)] hover:bg-primary-50'}
                      `}
                    >
                      <CategoryIcon iconName={icon} color={form.icon === icon ? 'white' : 'currentColor'} size={16} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color picker */}
            <div className="mb-6">
              <label className="input-label block mb-2">Color</label>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map(color => (
                  <button
                    key={color}
                    type="button"
                    id={`color-opt-${color.replace('#','')}`}
                    onClick={() => setForm(f => ({ ...f, color }))}
                    className={`w-8 h-8 rounded-full transition-all ${
                      form.color === color ? 'scale-125 ring-2 ring-offset-2 ring-primary-500' : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Color ${color}`}
                  />
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button onClick={() => setShowForm(false)} className="btn-ghost btn-md flex-1">
                Cancel
              </button>
              <button
                id="save-category-btn"
                onClick={handleSave}
                disabled={saving}
                className="btn-primary btn-md flex-1"
              >
                {saving ? <LoadingSpinner size="sm" /> : <><Check size={16} /> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
      <ConfirmDialog
        isOpen={!!delItem}
        title="Deactivate?"
        message={`"${delItem?.name}" will be hidden from dropdowns. Old transactions will still show it.`}
        confirmText="Deactivate"
        onConfirm={handleDelete}
        onCancel={() => setDelItem(null)}
        variant="danger"
      />
    </div>
  );
}
