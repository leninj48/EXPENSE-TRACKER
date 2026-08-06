/**
 * AddExpense — form to add or edit an expense.
 * Props (via location.state): editData (for edit mode)
 */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, DollarSign } from 'lucide-react';
import CategoryDropdown, { PaymentMethodDropdown } from '@/components/forms/CategoryDropdown';
import RemarksTagSelector from '@/components/forms/RemarksTagSelector';
import { LoadingSpinner, showToast } from '@/components/ui/index';
import { useApp } from '@/context/AppContext';
import api from '@/services/api';
import { today } from '@/utils/formatters';

export default function AddExpense() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { refresh, settings } = useApp();

  // Edit mode: prefill from passed state
  const editData = location.state?.editData || null;
  const isEdit   = !!editData;

  const [form, setForm] = useState({
    date:     editData?.date     || today(),
    amount:   editData?.amount   ? String(editData.amount) : '',
    category: editData?.category || '',
    payment:  editData?.payment  || '',
    remarks:  editData?.remarks  || '',
    notes:    editData?.notes    || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors]         = useState({});

  const symbol = settings?.currencySymbol || '₹';

  // ── Validation ───────────────────────────────────────────────
  function validate() {
    const e = {};
    if (!form.date)     e.date     = 'Date is required';
    if (!form.amount || parseFloat(form.amount) <= 0) e.amount = 'Enter a valid amount';
    if (!form.category) e.category = 'Category is required';
    return e;
  }

  // ── Submit ───────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});

    try {
      setSubmitting(true);
      const payload = { ...form, amount: parseFloat(form.amount) };

      if (isEdit) {
        await api.expenses.update({ id: editData.id, ...payload });
        showToast('Expense updated ✓');
      } else {
        await api.expenses.add(payload);
        showToast('Expense added ✓');
      }

      refresh(); // refresh summary in context
      navigate(-1);
    } catch (err) {
      showToast(err.message || 'Failed to save expense', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const set = (field) => (val) => setForm(prev => ({ ...prev, [field]: val }));
  const setFromEvent = (field) => (e) => set(field)(e.target.value);

  return (
    <div className="page-container max-w-lg">

      {/* ── Amount hero input ── */}
      <div className="card-primary rounded-3xl mb-6 animate-slide-up">
        <p className="text-white/70 text-sm font-semibold mb-3 uppercase tracking-wider">
          {isEdit ? 'Edit Expense' : 'Amount'}
        </p>
        <div className="flex items-center gap-3">
          <span className="text-4xl font-bold text-white/60">{symbol}</span>
          <input
            id="amount-input"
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
          <label htmlFor="date-input" className="input-label">
            Date <span className="text-danger-500">*</span>
          </label>
          <input
            id="date-input"
            type="date"
            value={form.date}
            onChange={setFromEvent('date')}
            className="input"
            required
            max={today()}
          />
          {errors.date && <p className="text-xs text-danger-500 mt-1">{errors.date}</p>}
        </div>

        {/* Category */}
        <CategoryDropdown
          value={form.category}
          onChange={set('category')}
          required
        />
        {errors.category && <p className="text-xs text-danger-500 -mt-4">{errors.category}</p>}

        {/* Payment Method */}
        <PaymentMethodDropdown
          value={form.payment}
          onChange={set('payment')}
        />

        {/* Remarks Tag */}
        <RemarksTagSelector
          value={form.remarks}
          onChange={set('remarks')}
        />

        {/* Notes */}
        <div className="input-group">
          <label htmlFor="notes-input" className="input-label">Notes (optional)</label>
          <textarea
            id="notes-input"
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
          id="submit-expense-btn"
          type="submit"
          disabled={submitting}
          className="btn-danger btn-xl mt-2"
        >
          {submitting
            ? <><LoadingSpinner size="sm" /> Saving…</>
            : <><Check size={18} /> {isEdit ? 'Update Expense' : 'Save Expense'}</>
          }
        </button>

        {/* Cancel */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn-ghost btn-xl"
        >
          Cancel
        </button>
      </form>
    </div>
  );
}
