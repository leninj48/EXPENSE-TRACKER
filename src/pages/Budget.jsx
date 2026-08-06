/**
 * Budget — monthly budget tracker with progress bar.
 */
import { useState } from 'react';
import { Target, TrendingDown, Calendar, Edit3, Check } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatCurrency, calcPercentage, currentMonth, formatMonth } from '@/utils/formatters';
import { showToast } from '@/components/ui/index';
import api from '@/services/api';

export default function Budget() {
  const { settings, summary, setSettings } = useApp();
  const [editing, setEditing]   = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  const symbol  = settings?.currencySymbol || '₹';
  const budget  = parseFloat(settings?.monthlyBudget || 25000);
  const spent   = summary?.monthlyExpenses || 0;
  const income  = summary?.monthlyIncome   || 0;
  const remaining = budget - spent;
  const pct     = calcPercentage(spent, budget);
  const isOver  = remaining < 0;

  const barColor = pct > 90 ? '#f43f5e' : pct > 70 ? '#f59e0b' : '#7152f3';

  async function saveBudget() {
    const val = parseFloat(budgetInput);
    if (!val || val <= 0) { showToast('Enter a valid budget', 'warning'); return; }
    try {
      await api.settings.update('monthlyBudget', String(val));
      setSettings({ monthlyBudget: String(val) });
      setEditing(false);
      showToast('Budget updated ✓');
    } catch {
      showToast('Failed to update budget', 'error');
    }
  }

  // Daily breakdown data (rough)
  const cycleStart = new Date(summary?.cycle?.startDate || new Date());
  const cycleEnd = new Date(summary?.cycle?.endDate || new Date());
  const todayDate = new Date();
  
  const daysInCycle = Math.round((cycleEnd - cycleStart) / (1000 * 60 * 60 * 24)) + 1;
  const daysPassed = Math.max(1, Math.min(daysInCycle, Math.round((todayDate - cycleStart) / (1000 * 60 * 60 * 24)) + 1));

  const dailyAllowance = budget / (daysInCycle || 30);
  const expectedSpend  = dailyAllowance * daysPassed;
  const pace = spent <= expectedSpend ? 'On track 🎯' : 'Over pace ⚠️';

  return (
    <div className="page-container">

      {/* ── Hero budget card ── */}
      <div className="card-primary rounded-3xl mb-5 animate-slide-up">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-white/70 text-xs uppercase tracking-wider mb-1">
              {summary?.cycle?.label || formatMonth(currentMonth())} Budget
            </p>
            {editing ? (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-2xl font-bold text-white/60">{symbol}</span>
                <input
                  id="budget-edit-input"
                  type="number"
                  value={budgetInput}
                  onChange={e => setBudgetInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && saveBudget()}
                  placeholder={String(budget)}
                  className="
                    bg-transparent text-white text-2xl font-bold outline-none
                    border-b-2 border-white/40 focus:border-white pb-1 w-40 tabular
                  "
                  autoFocus
                />
                <button onClick={saveBudget} className="p-2 bg-white/20 rounded-xl hover:bg-white/30 transition">
                  <Check size={16} className="text-white" />
                </button>
              </div>
            ) : (
              <p className="text-3xl font-bold font-display text-white tabular mt-1">
                {formatCurrency(budget, symbol)}
              </p>
            )}
          </div>
          <button
            id="edit-budget-btn"
            onClick={() => { setEditing(!editing); setBudgetInput(String(budget)); }}
            className="p-2.5 bg-white/20 rounded-xl hover:bg-white/30 transition"
            aria-label="Edit budget"
          >
            <Edit3 size={16} className="text-white" />
          </button>
        </div>

        {/* Progress */}
        <div className="bg-white/20 rounded-full h-3 mb-3 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: 'white' }}
          />
        </div>
        <div className="flex justify-between">
          <p className="text-white/70 text-sm">
            Spent: <span className="text-white font-bold">{formatCurrency(spent, symbol)}</span>
          </p>
          <p className="text-white/70 text-sm">
            {pct}% used
          </p>
        </div>
      </div>

      {/* ── Status card ── */}
      <div className={`card mb-5 animate-slide-up border-l-4 ${
        isOver ? 'border-l-danger-500' : remaining / budget < 0.2 ? 'border-l-warning-500' : 'border-l-success-500'
      }`} style={{ animationDelay: '0.05s' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
              {isOver ? 'Over Budget!' : 'Remaining'}
            </p>
            <p className={`text-2xl font-bold font-display tabular ${isOver ? 'amount-expense' : 'amount-income'}`}>
              {isOver ? '-' : '+'}{formatCurrency(Math.abs(remaining), symbol)}
            </p>
          </div>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
            isOver ? 'bg-danger-100 dark:bg-danger-950/30' : 'bg-success-100 dark:bg-success-950/30'
          }`}>
            <Target size={24} className={isOver ? 'text-danger-500' : 'text-success-500'} strokeWidth={2} />
          </div>
        </div>
      </div>

      {/* ── Stats grid ── */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: 'Daily Allowance', value: formatCurrency(dailyAllowance, symbol), icon: Calendar, color: '#7152f3' },
          { label: 'Monthly Income', value: formatCurrency(income, symbol),         icon: TrendingDown, color: '#10b981' },
          { label: 'Expected Spend', value: formatCurrency(expectedSpend, symbol),  icon: Target, color: '#f59e0b' },
          { label: 'Pace',           value: pace,                                    icon: TrendingDown, color: pct > (daysPassed / daysInCycle * 100) ? '#f43f5e' : '#10b981' },
        ].map((s, i) => (
          <div key={i} className="card animate-fade-in" style={{ animationDelay: `${0.1 + i * 0.04}s` }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${s.color}20` }}>
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
            </div>
            <p className="text-base font-bold font-display tabular" style={{ color: 'var(--text-primary)' }}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* ── Bar visual of spent vs budget ── */}
      <div className="card animate-fade-in">
        <h2 className="section-title">Budget Progress</h2>
        <div className="flex flex-col gap-4">
          {[
            { label: 'Budget',  value: budget, color: '#7152f3' },
            { label: 'Spent',   value: spent,  color: '#f43f5e' },
            { label: 'Income',  value: income, color: '#10b981' },
          ].map(({ label, value, color }) => (
            <div key={label}>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</span>
                <span className="text-sm font-bold tabular" style={{ color }}>{formatCurrency(value, symbol)}</span>
              </div>
              <div className="progress-bar-track h-2.5">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${calcPercentage(value, Math.max(budget, spent, income))}%`,
                    background: color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
