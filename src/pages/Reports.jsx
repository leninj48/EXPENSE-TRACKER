/**
 * Reports — Chart.js charts: Pie (category), Line (daily trend), Bar (monthly income vs expense).
 */
import { useState, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  ArcElement, Tooltip, Legend, CategoryScale,
  LinearScale, PointElement, LineElement, BarElement,
  Filler, Title,
} from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { formatCurrency, formatMonth, currentMonth } from '@/utils/formatters';
import { format } from 'date-fns';

// Register Chart.js modules
ChartJS.register(
  ArcElement, Tooltip, Legend, CategoryScale,
  LinearScale, PointElement, LineElement, BarElement,
  Filler, Title
);

// ── Color palette for charts ──────────────────────────────────
const CHART_COLORS = [
  '#7152f3','#f43f5e','#10b981','#f59e0b','#3b82f6',
  '#ec4899','#06b6d4','#8b5cf6','#22c55e','#ef4444',
];

export default function Reports() {
  const { isDark } = useTheme();
  const { categories, expenses, income, settings } = useApp();

  const [month, setMonth] = useState(currentMonth());

  // Compute report locally based on selected month + budget start date
  const startDay = parseInt(settings?.budgetStartDate || 1, 10);
  const [y, m] = month.split('-');
  const year = parseInt(y, 10);
  const mon = parseInt(m, 10) - 1; // 0-indexed
  
  const cycleStart = new Date(year, mon, startDay);
  const cycleEnd = new Date(year, mon + 1, startDay - 1);
  const startDateStr = format(cycleStart, 'yyyy-MM-dd');
  const endDateStr = format(cycleEnd, 'yyyy-MM-dd');

  let totalExpenses = 0;
  let totalIncome = 0;
  const byCategory = {};
  const byPayment = {};
  const dailyExpenses = {};
  const dailyIncome = {};

  expenses.forEach(r => {
    if (r.date >= startDateStr && r.date <= endDateStr) {
      const amt = parseFloat(r.amount) || 0;
      totalExpenses += amt;
      byCategory[r.category] = (byCategory[r.category] || 0) + amt;
      byPayment[r.payment] = (byPayment[r.payment] || 0) + amt;
      dailyExpenses[r.date] = (dailyExpenses[r.date] || 0) + amt;
    }
  });

  income.forEach(r => {
    if (r.date >= startDateStr && r.date <= endDateStr) {
      const amt = parseFloat(r.amount) || 0;
      totalIncome += amt;
      dailyIncome[r.date] = (dailyIncome[r.date] || 0) + amt;
    }
  });

  const dailyTrend = [];
  const daysInCycle = Math.round((cycleEnd - cycleStart) / (1000 * 60 * 60 * 24)) + 1;
  for (let d = 0; d < daysInCycle; d++) {
    const cur = new Date(year, mon, startDay + d);
    const dateStr = format(cur, 'yyyy-MM-dd');
    const dayLabel = format(cur, 'dd MMM');
    dailyTrend.push({
      day: dayLabel,
      expenses: dailyExpenses[dateStr] || 0,
      income: dailyIncome[dateStr] || 0
    });
  }

  // Shared chart options
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        labels: { color: textColor, font: { family: 'Inter', size: 12 }, padding: 16 },
      },
      tooltip: {
        backgroundColor: isDark ? '#1e293b' : '#ffffff',
        titleColor:      isDark ? '#f1f5f9' : '#0f172a',
        bodyColor:       isDark ? '#94a3b8' : '#475569',
        borderColor:     isDark ? '#334155' : '#e2e8f0',
        borderWidth:     1,
        padding:         12,
        cornerRadius:    12,
        callbacks: {
          label: (ctx) => ` ₹${ctx.parsed.toLocaleString('en-IN')}`,
        },
      },
    },
  };



  // ── Pie chart data (category breakdown) ──────────────────────
  const catEntries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const pieData = {
    labels: catEntries.map(([k]) => k),
    datasets: [{
      data:            catEntries.map(([, v]) => v),
      backgroundColor: catEntries.map((_, i) => {
        const cat = categories.find(c => c.name === catEntries[i][0]);
        return cat?.color || CHART_COLORS[i % CHART_COLORS.length];
      }),
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  // ── Line chart (daily spend trend) ───────────────────────────
  const lineData = {
    labels: dailyTrend.map(d => d.day),
    datasets: [
      {
        label:           'Expenses',
        data:            dailyTrend.map(d => d.expenses),
        borderColor:     '#f43f5e',
        backgroundColor: 'rgba(244,63,94,0.08)',
        fill:            true,
        tension:         0.4,
        pointRadius:     3,
        pointHoverRadius:6,
      },
      {
        label:           'Income',
        data:            dailyTrend.map(d => d.income),
        borderColor:     '#10b981',
        backgroundColor: 'rgba(16,185,129,0.08)',
        fill:            true,
        tension:         0.4,
        pointRadius:     3,
        pointHoverRadius:6,
      },
    ],
  };

  const lineOptions = {
    ...baseOptions,
    scales: {
      x: { ticks: { color: textColor, font: { size: 10 } }, grid: { color: gridColor } },
      y: {
        ticks: {
          color: textColor,
          font: { size: 10 },
          callback: (v) => `₹${v >= 1000 ? (v/1000).toFixed(1)+'K' : v}`,
        },
        grid: { color: gridColor },
        beginAtZero: true,
      },
    },
  };

  // ── Bar chart (payment method breakdown) ─────────────────────
  const payEntries = Object.entries(byPayment).sort((a, b) => b[1] - a[1]);
  const barData = {
    labels: payEntries.map(([k]) => k),
    datasets: [{
      label:           'Amount',
      data:            payEntries.map(([, v]) => v),
      backgroundColor: CHART_COLORS.map(c => `${c}cc`),
      borderRadius:    8,
      borderSkipped:   false,
    }],
  };

  const barOptions = {
    ...baseOptions,
    plugins: { ...baseOptions.plugins, legend: { display: false } },
    scales: {
      x: { ticks: { color: textColor, font: { size: 11 } }, grid: { display: false } },
      y: {
        ticks: {
          color: textColor, font: { size: 10 },
          callback: (v) => `₹${v >= 1000 ? (v/1000).toFixed(0)+'K' : v}`,
        },
        grid: { color: gridColor },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="page-container">

      {/* ── Month selector ── */}
      <div className="mb-5">
        <input
          id="reports-month-input"
          type="month"
          value={month}
          onChange={e => setMonth(e.target.value)}
          className="input"
        />
      </div>

      {/* ── Summary row ── */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="card-danger animate-fade-in">
          <p className="text-white/70 text-xs uppercase tracking-wider mb-1">Total Spent</p>
          <p className="text-xl font-bold font-display text-white tabular">
            {formatCurrency(totalExpenses)}
          </p>
        </div>
        <div className="card-success animate-fade-in">
          <p className="text-white/70 text-xs uppercase tracking-wider mb-1">Total Income</p>
          <p className="text-xl font-bold font-display text-white tabular">
            {formatCurrency(totalIncome)}
          </p>
        </div>
      </div>

      {/* ── Category Pie Chart ── */}
      {catEntries.length > 0 && (
        <div className="card mb-5 animate-fade-in">
          <h2 className="section-title">Category Breakdown</h2>
          <div className="max-w-xs mx-auto">
            <Pie data={pieData} options={{ ...baseOptions, plugins: { ...baseOptions.plugins, legend: { position: 'bottom', labels: { color: textColor, font: { family: 'Inter', size: 11 }, padding: 12 } } } }} />
          </div>
        </div>
      )}

      {/* ── Daily Trend Line Chart ── */}
      {dailyTrend.some(d => d.expenses > 0 || d.income > 0) && (
        <div className="card mb-5 animate-fade-in">
          <h2 className="section-title">Daily Spending Trend</h2>
          <Line data={lineData} options={lineOptions} />
        </div>
      )}

      {/* ── Payment Method Bar Chart ── */}
      {payEntries.length > 0 && (
        <div className="card mb-5 animate-fade-in">
          <h2 className="section-title">Payment Method Usage</h2>
          <Bar data={barData} options={barOptions} />
        </div>
      )}

      {/* ── Category breakdown table ── */}
      {catEntries.length > 0 && (
        <div className="card animate-fade-in">
          <h2 className="section-title">Category Details</h2>
          <div className="flex flex-col gap-3">
            {catEntries.map(([cat, amt], i) => {
              const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
              const catMeta = categories.find(c => c.name === cat);
              const color = catMeta?.color || CHART_COLORS[i % CHART_COLORS.length];
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{cat}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{pct}%</span>
                      <span className="text-sm font-bold amount-expense tabular">
                        {formatCurrency(amt)}
                      </span>
                    </div>
                  </div>
                  <div className="progress-bar-track h-2">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${pct}%`, background: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {catEntries.length === 0 && (
        <div className="card">
          <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
            No expense data for this cycle
          </p>
        </div>
      )}
    </div>
  );
}
