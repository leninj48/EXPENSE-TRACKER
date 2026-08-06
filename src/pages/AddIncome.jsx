/**
 * AddIncome — form to add or edit an income entry.
 */
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import RemarksTagSelector from '@/components/forms/RemarksTagSelector';
import { LoadingSpinner, showToast } from '@/components/ui/index';
import { useApp } from '@/context/AppContext';
import api from '@/services/api';
import { today } from '@/utils/formatters';

// Common income sources (expandable via category management)
const INCOME_SOURCES = ['Salary', 'Freelance', 'Business', 'Investment', 'Rental', 'Gift', 'Other'];

export default function AddIncome() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { refresh, settings } = useApp();

  const editData = location.state?.editData || null;
  const isEdit   = !!editData;

  const [form, setForm] = useState({
    date:    editData?.date    || today(),
    amount:  editData?.amount  ? String(editData.amount) : '',
    source:  editData?.source  || '',
    remarks: editData?.remarks || '',
    notes:   editData?.notes   || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors]         = useState({});

  const symbol = settings?.currencySymbol || '₹';

  function validate() {
    const e = {};
    if (!form.date)   e.date   = 'Date is required';
    if (!form.amount || parseFloat(form.amount) <= 0) e.amount = 'Enter a valid amount';
    if (!form.source) e.source = 'Source is required';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});

    try {
      setSubmitting(true);
      const payload = { ...form, amount: parseFloat(form.amount) };

      if (isEdit) {
        await api.income.update({ id: editData.id, ...payload });
        showToast('Income updated ✓');
      } else {
        await api.income.add(payload);
        showToast('Income added ✓');
      }

      refresh();
      navigate(-1);
    } catch (err) {
      showToast(err.message || 'Failed to save income', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const set = (field) => (val) => setForm(prev => ({ ...prev, [field]: val }));
  const setFromEvent = (field) => (e) => set(field)(e.target.value);

  return (
    <div className="page-container max-w-lg">

      {/* ── Amount hero input ── */}
      <div className="card-success rounded-3xl mb-6 animate-slide-up">
        <p className="text-white/70 text-sm font-semibold mb-3 uppercase tracking-wider">
          {isEdit ? 'Edit Income' : 'Amount'}
        </p>
        <div className="flex items-center gap-3">
          <span className="text-4xl font-bold text-white/60">{symbol}</span>
          <input
            id="income-amount-input"
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={setFromEvent('amount')}
            placeholder="0"
            className="
              flex-1 bg-transparent text-white text-4xl font-bold font-display
              placeholder-white/30 outline-none border-b-2 border-white/30
              focus:border-white pb-1 transition-colors duration-200 tabular
            "
            aria-label="Amount"
            autoFocus={!isEdit}
          />
        </div>
        {errors.amount && <p className="text-white/70 text-xs mt-2">{errors.amount}</p>}
      </div>

      {/* ── Form fields ── */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 animate-slide-up" style={{ animationDelay: '0.08s' }}>

        {/* Date */}
        <div className="input-group">
          <label htmlFor="income-date-input" className="input-label">
            Date <span className="text-danger-500">*</span>
          </label>
          <input
            id="income-date-input"
            type="date"
            value={form.date}
            onChange={setFromEvent('date')}
            className="input"
            required
            max={today()}
          />
          {errors.date && <p className="text-xs text-danger-500 mt-1">{errors.date}</p>}
        </div>

        {/* Source */}
        <div className="input-group">
          <label htmlFor="source-select" className="input-label">
            Source <span className="text-danger-500">*</span>
          </label>
          <select
            id="source-select"
            value={form.source}
            onChange={setFromEvent('source')}
            className="select"
            required
          >
            <option value="">Select source…</option>
            {INCOME_SOURCES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {errors.source && <p className="text-xs text-danger-500 mt-1">{errors.source}</p>}
        </div>

        {/* Remarks */}
        <RemarksTagSelector
          value={form.remarks}
          onChange={set('remarks')}
          id="income-remarks-input"
        />

        {/* Notes */}
        <div className="input-group">
          <label htmlFor="income-notes-input" className="input-label">Notes (optional)</label>
          <textarea
            id="income-notes-input"
            value={form.notes}
            onChange={setFromEvent('notes')}
            placeholder="Add any extra details…"
            rows={3}
            className="input resize-none"
            maxLength={500}
          />
        </div>

        {/* Submit */}
        <button
          id="submit-income-btn"
          type="submit"
          disabled={submitting}
          className="btn-success btn-xl mt-2"
        >
          {submitting
            ? <><LoadingSpinner size="sm" /> Saving…</>
            : <><Check size={18} /> {isEdit ? 'Update Income' : 'Save Income'}</>
          }
        </button>

        <button type="button" onClick={() => navigate(-1)} className="btn-ghost btn-xl">
          Cancel
        </button>
      </form>
    </div>
  );
}
