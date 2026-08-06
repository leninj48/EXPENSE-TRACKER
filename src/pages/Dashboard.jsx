/**
 * Dashboard — home screen.
 * Shows: balance, income/expense totals, today's expenses, recent transactions.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, TrendingDown, TrendingUp, Calendar, Target, ChevronRight, RefreshCw } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import SummaryCard, { StatTile } from '@/components/ui/SummaryCard';
import TransactionCard from '@/components/ui/TransactionCard';
import { LoadingSpinner, EmptyState, SkeletonCard } from '@/components/ui/index';
import { formatCurrency, formatMonth, currentMonth, calcPercentage } from '@/utils/formatters';

export default function Dashboard() {
  const navigate = useNavigate();
  const { summary, categories, settings, loading, error, refresh } = useApp();
  const { isDark } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const symbol = settings?.currencySymbol || '₹';
  const budget = parseFloat(settings?.monthlyBudget || 25000);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setTimeout(() => setRefreshing(false), 800);
  };

  if (loading) {
    return (
      <div className="page-container">
        <SkeletonCard className="h-36 mb-4" />
        <div className="grid grid-cols-2 gap-3 mb-4">
          <SkeletonCard lines={1} />
          <SkeletonCard lines={1} />
          <SkeletonCard lines={1} />
          <SkeletonCard lines={1} />
        </div>
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} className="mt-3" />
        <SkeletonCard lines={3} className="mt-3" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <EmptyState
          title="Couldn't load data"
          subtitle={error}
          action={{ label: 'Retry', onClick: refresh }}
        />
      </div>
    );
  }

  const {
    balance = 0, totalIncome = 0, totalExpenses = 0,
    monthlyExpenses = 0, todayExpenses = 0,
    topCategory, avgDailyExpense = 0, recentTransactions = []
  } = summary || {};

  const budgetPercent = calcPercentage(monthlyExpenses, budget);
  const budgetRemaining = budget - monthlyExpenses;

  // Group recent transactions by date
  const grouped = recentTransactions.reduce((acc, t) => {
    const key = t.date;
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});

  return (
    <div className="page-container">

      {/* ── Header greeting ── */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            {summary?.cycle?.label || formatMonth(currentMonth())}
          </p>
          <p className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
            Hi, {settings?.userName || 'there'} 👋
          </p>
        </div>
        <button
          id="refresh-btn"
          onClick={handleRefresh}
          className="btn-icon tap-target"
          aria-label="Refresh data"
        >
          <RefreshCw
            size={18}
            className={`transition-all duration-500 ${refreshing ? 'animate-spin text-primary-500' : ''}`}
          />
        </button>
      </div>

      {/* ── Balance card (full width) ── */}
      <div className="mb-3 animate-slide-up">
        <SummaryCard
          type="balance"
          amount={balance}
          subtitle={`Income ${formatCurrency(totalIncome, symbol)} · Spent ${formatCurrency(totalExpenses, symbol)}`}
          currencySymbol={symbol}
        />
      </div>

      {/* ── 4-stat grid ── */}
      <div className="grid grid-cols-2 gap-3 mb-5 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <SummaryCard type="income"  amount={totalIncome}    currencySymbol={symbol} />
        <SummaryCard type="expense" amount={totalExpenses}  currencySymbol={symbol} />
        <StatTile
          label="Today's Spend"
          value={todayExpenses}
          icon={Calendar}
          color="#f43f5e"
          currencySymbol={symbol}
        />
        <StatTile
          label="Daily Average"
          value={avgDailyExpense}
          icon={TrendingDown}
          color="#f59e0b"
          currencySymbol={symbol}
        />
      </div>

      {/* ── Monthly Budget progress ── */}
      {budget > 0 && (
        <div className="card mb-5 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target size={16} className="text-primary-500" />
              <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Monthly Budget
              </span>
            </div>
            <button
              id="budget-link-btn"
              onClick={() => navigate('/budget')}
              className="text-xs text-primary-500 font-semibold"
            >
              Details
            </button>
          </div>

          <div className="flex items-end justify-between mb-2">
            <div>
              <p className="text-xl font-bold font-display tabular" style={{ color: 'var(--text-primary)' }}>
                {formatCurrency(monthlyExpenses, symbol)}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                of {formatCurrency(budget, symbol)} budget
              </p>
            </div>
            <div className="text-right">
              <p className={`text-sm font-bold ${budgetRemaining >= 0 ? 'text-success-500' : 'text-danger-500'}`}>
                {budgetRemaining >= 0 ? 'Left: ' : 'Over by: '}
                {formatCurrency(Math.abs(budgetRemaining), symbol)}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{budgetPercent}%</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{
                width: `${budgetPercent}%`,
                background: budgetPercent > 90
                  ? 'linear-gradient(90deg, #f43f5e, #fb7185)'
                  : budgetPercent > 70
                    ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                    : 'linear-gradient(90deg, #7152f3, #a855f7)',
              }}
            />
          </div>
        </div>
      )}

      {/* ── Top Category ── */}
      {topCategory && (
        <div className="card mb-5 animate-slide-up" style={{ animationDelay: '0.12s' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: 'var(--text-muted)' }}>
                Top Spending Category
              </p>
              <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                {topCategory.name}
              </p>
            </div>
            <p className="text-lg font-bold amount-expense tabular">
              {formatCurrency(topCategory.amount, symbol)}
            </p>
          </div>
        </div>
      )}

      {/* ── Quick Actions ── */}
      <div className="grid grid-cols-2 gap-3 mb-6 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <button
          id="quick-add-expense-btn"
          onClick={() => navigate('/add-expense')}
          className="btn-danger btn-lg w-full py-3"
        >
          <TrendingDown size={18} />
          Add Expense
        </button>
        <button
          id="quick-add-income-btn"
          onClick={() => navigate('/add-income')}
          className="btn-success btn-lg w-full py-3"
        >
          <TrendingUp size={18} />
          Add Income
        </button>
      </div>

      {/* ── Recent Transactions ── */}
      <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-title mb-0">Recent Transactions</h2>
          <button
            id="view-all-transactions-btn"
            onClick={() => navigate('/transactions')}
            className="flex items-center gap-1 text-xs text-primary-500 font-semibold tap-target"
          >
            View All <ChevronRight size={14} />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            subtitle="Add your first expense or income to get started"
            action={{ label: '+ Add Expense', onClick: () => navigate('/add-expense') }}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {recentTransactions.slice(0, 8).map(t => (
              <TransactionCard
                key={`${t.type}-${t.id}`}
                transaction={t}
                categories={categories}
                compact
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
