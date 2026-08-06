/**
 * CategoryDropdown — dynamic dropdown fetching categories from AppContext.
 * Renders icons + colors from the categories list.
 */
import { useApp } from '@/context/AppContext';
import { CategoryIcon } from '@/components/ui/TransactionCard';

export default function CategoryDropdown({ value, onChange, id = 'category-select', label = 'Category', required = false }) {
  const { categories } = useApp();

  return (
    <div className="input-group">
      <label htmlFor={id} className="input-label">
        {label} {required && <span className="text-danger-500">*</span>}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={e => onChange(e.target.value)}
          required={required}
          className="select"
        >
          <option value="">Select {label}…</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
      {/* Color indicator for selected category */}
      {value && (() => {
        const selected = categories.find(c => c.name === value);
        if (!selected) return null;
        return (
          <div className="flex items-center gap-2 mt-2 px-1">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${selected.color}25` }}
            >
              <CategoryIcon iconName={selected.icon} color={selected.color} size={14} />
            </div>
            <span className="text-xs font-medium" style={{ color: selected.color }}>
              {selected.name}
            </span>
          </div>
        );
      })()}
    </div>
  );
}

// ── PaymentMethodDropdown ─────────────────────────────────────
export function PaymentMethodDropdown({ value, onChange, id = 'payment-select', required = false }) {
  const { paymentMethods } = useApp();

  return (
    <div className="input-group">
      <label htmlFor={id} className="input-label">
        Payment Method {required && <span className="text-danger-500">*</span>}
      </label>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        className="select"
      >
        <option value="">Select method…</option>
        {paymentMethods.map(pm => (
          <option key={pm.id} value={pm.name}>
            {pm.name}
          </option>
        ))}
      </select>
    </div>
  );
}
