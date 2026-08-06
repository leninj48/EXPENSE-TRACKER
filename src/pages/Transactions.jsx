/**
 * Transactions — full list with search, filters, edit, delete.
 */
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, TrendingDown, TrendingUp, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import TransactionCard from '@/components/ui/TransactionCard';
import { SearchBar, LoadingSpinner, EmptyState, ConfirmDialog, SkeletonCard } from '@/components/ui/index';
import { showToast } from '@/components/ui/index';
import api from '@/services/api';
import { currentMonth, formatMonth } from '@/utils/formatters';

export default function Transactions() {
  const navigate = useNavigate();
  const { categories, paymentMethods, refresh } = useApp();

  const [expenses, setExpenses]     = useState([]);
  const [income, setIncome]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab]   = useState('all'); // all | expense | income
  const [filters, setFilters]       = useState({
    month: currentMonth(), category: '', payment: '', remarks: '',
  });
  const [deleting, setDeleting]     = useState(null); // transaction to delete
  const [showConfirm, setShowConfirm] = useState(false);

  // Load data
  useEffect(() => {
    loadData();
  }, [filters.month]);

  async function loadData() {
    setLoading(true);
    try {
      const [exp, inc] = await Promise.all([
        api.expenses.getAll({ month: filters.month }),
        api.income.getAll({ month: filters.month }),
      ]);
      setExpenses(exp || []);
      setIncome(inc || []);
    } catch (err) {
      showToast('Failed to load transactions', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Merged + filtered list
  const allTransactions = useMemo(() => {
    const merged = [
      ...(expenses || []).map(e => ({ ...e, type: 'expense' })),
      ...(income   || []).map(i => ({ ...i, type: 'income'  })),
    ].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    return merged.filter(t => {
      if (activeTab === 'expense' && t.type !== 'expense') return false;
      if (activeTab === 'income'  && t.type !== 'income')  return false;
      if (filters.category && t.category !== filters.category) return false;
      if (filters.payment  && t.payment  !== filters.payment)  return false;
      if (filters.remarks  && t.remarks  !== filters.remarks)  return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          (t.category || '').toLowerCase().includes(q) ||
          (t.source   || '').toLowerCase().includes(q) ||
          (t.remarks  || '').toLowerCase().includes(q) ||
          (t.notes    || '').toLowerCase().includes(q) ||
          String(t.amount).includes(q)
        );
      }
      return true;
    });
  }, [expenses, income, activeTab, filters, search]);

  // Group by date
  const grouped = useMemo(() => {
    const g = {};
    allTransactions.forEach(t => {
      if (!g[t.date]) g[t.date] = [];
      g[t.date].push(t);
    });
    return g;
  }, [allTransactions]);

  // Edit handler
  function handleEdit(transaction) {
    const route = transaction.type === 'income' ? '/add-income' : '/add-expense';
    navigate(route, { state: { editData: transaction } });
  }

  // Delete handler
  function handleDeleteRequest(transaction) {
    setDeleting(transaction);
    setShowConfirm(true);
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      if (deleting.type === 'income') await api.income.delete(deleting.id);
      else await api.expenses.delete(deleting.id);
      showToast('Deleted successfully');
      setShowConfirm(false);
      setDeleting(null);
      refresh();
      loadData();
    } catch (err) {
      showToast('Failed to delete', 'error');
    }
  }

  const activeFilterCount = [filters.category, filters.payment, filters.remarks].filter(Boolean).length;

  return (
    <div className="page-container">

      {/* ── Month selector ── */}
      <div className="flex items-center gap-3 mb-4">
        <input
          id="month-filter"
          type="month"
          value={filters.month}
          onChange={e => setFilters(f => ({ ...f, month: e.target.value }))}
          className="input flex-1 py-2.5 text-sm"
        />
        <button
          id="filter-toggle-btn"
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-icon relative tap-target px-3 py-2.5 rounded-xl border-2 transition-colors ${
            activeFilterCount > 0
              ? 'border-primary-400 text-primary-500 bg-primary-50 dark:bg-primary-950/20'
              : 'border-[var(--border-color)]'
          }`}
          aria-label="Filters"
        >
          <SlidersHorizontal size={18} />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* ── Filter panel ── */}
      {showFilters && (
        <div className="card mb-4 animate-slide-down flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Filters</span>
            <button
              onClick={() => { setFilters(f => ({ ...f, category: '', payment: '', remarks: '' })); }}
              className="text-xs text-primary-500 font-semibold"
            >
              Clear all
            </button>
          </div>

          {/* Category filter */}
          <div className="input-group">
            <label className="input-label">Category</label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
              className="select"
            >
              <option value="">All categories</option>
              {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>

          {/* Payment filter */}
          <div className="input-group">
            <label className="input-label">Payment Method</label>
            <select
              id="filter-payment"
              value={filters.payment}
              onChange={e => setFilters(f => ({ ...f, payment: e.target.value }))}
              className="select"
            >
              <option value="">All methods</option>
              {paymentMethods.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* ── Search ── */}
      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search transactions…"
        />
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-2 mb-4 p-1 rounded-2xl" style={{ backgroundColor: 'var(--bg-card-2)', border: '1px solid var(--border-color)' }}>
        {[
          { id: 'all',     label: 'All' },
          { id: 'expense', label: 'Expenses', icon: TrendingDown },
          { id: 'income',  label: 'Income',   icon: TrendingUp },
        ].map(tab => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-semibold
              transition-all duration-200
              ${activeTab === tab.id
                ? 'bg-primary-500 text-white shadow-primary'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }
            `}
          >
            {tab.icon && <tab.icon size={14} />}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Transactions list ── */}
      {loading ? (
        <div className="flex flex-col gap-2">
          {[1,2,3,4,5].map(i => <SkeletonCard key={i} lines={1} />)}
        </div>
      ) : allTransactions.length === 0 ? (
        <EmptyState
          title="No transactions found"
          subtitle={search ? 'Try a different search term' : 'Add an expense or income to get started'}
          action={!search ? { label: '+ Add Expense', onClick: () => navigate('/add-expense') } : undefined}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {Object.entries(grouped).map(([date, transactions]) => (
            <div key={date}>
              {/* Date header */}
              <div className="flex items-center gap-3 mb-2 px-1">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {date}
                </span>
                <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border-color)' }} />
                <span className="text-xs font-semibold amount-expense">
                  -{transactions
                    .filter(t => t.type === 'expense')
                    .reduce((s, t) => s + parseFloat(t.amount), 0)
                    .toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 })}
                </span>
              </div>

              {/* Cards */}
              <div className="flex flex-col gap-2">
                {transactions.map(t => (
                  <TransactionCard
                    key={`${t.type}-${t.id}`}
                    transaction={t}
                    categories={categories}
                    onEdit={handleEdit}
                    onDelete={handleDeleteRequest}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Confirm delete ── */}
      <ConfirmDialog
        isOpen={showConfirm}
        title="Delete Transaction?"
        message={`This will permanently delete the ${
          deleting?.type === 'income' ? 'income' : 'expense'
        } of ₹${deleting?.amount || ''}. This cannot be undone.`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => { setShowConfirm(false); setDeleting(null); }}
        variant="danger"
      />
    </div>
  );
}
