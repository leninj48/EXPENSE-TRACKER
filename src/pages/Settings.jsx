/**
 * Settings — theme, currency, budget, export, categories link, PIN.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Moon, Sun, Tag, Wallet, Download, Lock, LockOpen,
  ChevronRight, DollarSign, User, Info, Database, CalendarDays
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { showToast } from '@/components/ui/index';
import { exportToCSV, exportFullReport } from '@/utils/exportUtils';
import api from '@/services/api';

// ── Reusable setting row ──────────────────────────────────────
function SettingRow({ icon: Icon, label, sublabel, onClick, rightEl, id }) {
  return (
    <button
      id={id}
      onClick={onClick}
      className="
        w-full flex items-center gap-4 p-4
        hover:bg-surface-50 dark:hover:bg-surface-800/50
        transition-colors rounded-2xl active:scale-[0.99]
        text-left
      "
    >
      <div className="w-10 h-10 rounded-2xl bg-primary-100 dark:bg-primary-950/40 flex items-center justify-center flex-shrink-0">
        <Icon size={18} className="text-primary-500" strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</p>
        {sublabel && <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>{sublabel}</p>}
      </div>
      {rightEl || <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />}
    </button>
  );
}

function SectionHeader({ title }) {
  return (
    <p className="px-1 pt-4 pb-2 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
      {title}
    </p>
  );
}

export default function Settings() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { isPinSet, pinEnabled, clearPin, setPin } = useAuth();
  const { settings, setSettings, summary, refresh } = useApp();

  const [showNameEdit, setShowNameEdit] = useState(false);
  const [nameInput,    setNameInput]    = useState(settings?.userName || '');
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [pinInput,     setPinInput]     = useState('');
  const [pinConfirm,   setPinConfirm]   = useState('');
  const [exporting,    setExporting]    = useState(false);
  
  const [showCycleEdit, setShowCycleEdit] = useState(false);
  const [cycleInput,    setCycleInput]    = useState(settings?.budgetStartDate || 1);

  async function saveName() {
    if (!nameInput.trim()) return;
    await api.settings.update('userName', nameInput.trim());
    setSettings({ userName: nameInput.trim() });
    setShowNameEdit(false);
    showToast('Name updated ✓');
  }

  async function handleSetPin() {
    if (pinInput.length < 4) { showToast('PIN must be at least 4 digits', 'warning'); return; }
    if (pinInput !== pinConfirm) { showToast('PINs do not match', 'error'); return; }
    await setPin(pinInput);
    setShowPinSetup(false);
    setPinInput('');
    setPinConfirm('');
    showToast('PIN set successfully ✓');
  }

  async function handleExport(format) {
    setExporting(true);
    try {
      const [expenses, income] = await Promise.all([
        api.expenses.getAll(),
        api.income.getAll(),
      ]);
      if (format === 'csv') {
        exportToCSV(expenses, 'expenses');
      } else {
        exportFullReport(expenses, income);
      }
      showToast(`Exported as ${format.toUpperCase()} ✓`);
    } catch (err) {
      showToast('Export failed', 'error');
    } finally {
      setExporting(false);
    }
  }

  const isMock = api.isMockMode;

  return (
    <div className="page-container">

      {/* ── Profile card ── */}
      <div className="card-primary rounded-3xl mb-5 animate-slide-up">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
            <User size={28} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xl font-bold font-display truncate">
              {settings?.userName || 'User'}
            </p>
            <p className="text-white/60 text-sm">
              Balance: {settings?.currencySymbol || '₹'}{(summary?.balance || 0).toLocaleString('en-IN')}
            </p>
          </div>
          <button
            id="edit-name-btn"
            onClick={() => { setShowNameEdit(true); setNameInput(settings?.userName || ''); }}
            className="p-2 bg-white/20 rounded-xl hover:bg-white/30 transition"
          >
            <User size={16} className="text-white" />
          </button>
        </div>
      </div>

      {/* ── Mock mode banner ── */}
      {isMock && (
        <div className="card border-l-4 border-l-warning-500 mb-4 animate-fade-in">
          <div className="flex items-start gap-3">
            <Database size={16} className="text-warning-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Mock Mode Active</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Set VITE_GOOGLE_SCRIPT_URL in .env to connect to Google Sheets
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Appearance ── */}
      <div className="card mb-4 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <SectionHeader title="Appearance" />
        <SettingRow
          id="theme-setting"
          icon={isDark ? Moon : Sun}
          label="Theme"
          sublabel={isDark ? 'Dark mode' : 'Light mode'}
          onClick={toggleTheme}
          rightEl={
            <div className="w-11 h-6 rounded-full relative transition-colors duration-200" style={{ backgroundColor: isDark ? '#7152f3' : '#e2e8f0' }}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${isDark ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
          }
        />
      </div>

      {/* ── Data ── */}
      <div className="card mb-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <SectionHeader title="Data" />
        <SettingRow
          id="manage-categories-btn"
          icon={Tag}
          label="Manage Categories"
          sublabel={`${settings?.categories?.length || 'Custom'} categories`}
          onClick={() => navigate('/manage-categories')}
        />
        <div className="divider my-0" />
        <SettingRow
          id="manage-payments-btn"
          icon={Wallet}
          label="Manage Payment Methods"
          sublabel="Add or edit payment methods"
          onClick={() => navigate('/manage-categories')}
        />
        <div className="divider my-0" />
        <SettingRow
          id="budget-setting-btn"
          icon={DollarSign}
          label="Monthly Budget"
          sublabel={`${settings?.currencySymbol || '₹'}${Number(settings?.monthlyBudget || 25000).toLocaleString('en-IN')}`}
          onClick={() => navigate('/budget')}
        />
        <div className="divider my-0" />
        <SettingRow
          id="budget-cycle-btn"
          icon={CalendarDays}
          label="Budget Reset Date"
          sublabel={`Resets on the ${settings?.budgetStartDate || 1} of every month`}
          onClick={() => { setShowCycleEdit(true); setCycleInput(settings?.budgetStartDate || 1); }}
        />
      </div>

      {/* ── Export ── */}
      <div className="card mb-4 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <SectionHeader title="Export" />
        <SettingRow
          id="export-csv-btn"
          icon={Download}
          label="Export as CSV"
          sublabel="Download all expenses as CSV"
          onClick={() => handleExport('csv')}
          rightEl={exporting ? <span className="text-xs text-primary-500 font-semibold">…</span> : <Download size={16} className="text-primary-500" />}
        />
        <div className="divider my-0" />
        <SettingRow
          id="export-excel-btn"
          icon={Download}
          label="Export as Excel"
          sublabel="Download expenses + income as .xlsx"
          onClick={() => handleExport('excel')}
          rightEl={exporting ? <span className="text-xs text-primary-500 font-semibold">…</span> : <Download size={16} className="text-primary-500" />}
        />
      </div>

      {/* ── Security ── */}
      {pinEnabled && (
        <div className="card mb-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <SectionHeader title="Security" />
          {isPinSet ? (
            <SettingRow
              id="remove-pin-btn"
              icon={LockOpen}
              label="Remove PIN Lock"
              sublabel="Disable app lock"
              onClick={() => { clearPin(); showToast('PIN removed'); }}
              rightEl={<LockOpen size={16} className="text-danger-500" />}
            />
          ) : (
            <SettingRow
              id="set-pin-btn"
              icon={Lock}
              label="Set PIN Lock"
              sublabel="Protect app with a 4+ digit PIN"
              onClick={() => setShowPinSetup(true)}
            />
          )}
        </div>
      )}

      {/* ── About ── */}
      <div className="card animate-fade-in">
        <SectionHeader title="About" />
        <SettingRow
          id="about-btn"
          icon={Info}
          label="Expense Tracker"
          sublabel="v1.0.0 · Built with React + Google Sheets"
          onClick={() => {}}
          rightEl={<span />}
        />
      </div>

      {/* ── Name edit modal ── */}
      {showNameEdit && (
        <div className="modal-overlay" onClick={() => setShowNameEdit(false)}>
          <div className="modal-content max-w-sm mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Edit Name</h2>
            <input
              id="name-edit-input"
              type="text"
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              className="input mb-4"
              placeholder="Your name"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && saveName()}
            />
            <div className="flex gap-3">
              <button onClick={() => setShowNameEdit(false)} className="btn-ghost btn-md flex-1">Cancel</button>
              <button id="save-name-btn" onClick={saveName} className="btn-primary btn-md flex-1">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Cycle edit modal ── */}
      {showCycleEdit && (
        <div className="modal-overlay" onClick={() => setShowCycleEdit(false)}>
          <div className="modal-content max-w-sm mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Budget Cycle</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Enter the day of the month your budget resets (1-28).</p>
            <input
              id="cycle-edit-input"
              type="number"
              min="1" max="28"
              value={cycleInput}
              onChange={e => setCycleInput(e.target.value)}
              className="input mb-4"
              placeholder="1"
              autoFocus
            />
            <div className="flex gap-3">
              <button onClick={() => setShowCycleEdit(false)} className="btn-ghost btn-md flex-1">Cancel</button>
              <button id="save-cycle-btn" onClick={async () => {
                let v = parseInt(cycleInput, 10);
                if (isNaN(v) || v < 1 || v > 28) { showToast('Must be between 1 and 28'); return; }
                await api.settings.update('budgetStartDate', v);
                setSettings({ budgetStartDate: v });
                setShowCycleEdit(false);
                showToast('Budget cycle updated ✓');
              }} className="btn-primary btn-md flex-1">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* ── PIN setup modal ── */}
      {showPinSetup && (
        <div className="modal-overlay" onClick={() => setShowPinSetup(false)}>
          <div className="modal-content max-w-sm mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Set PIN Lock</h2>
            <div className="input-group mb-4">
              <label className="input-label">New PIN (4+ digits)</label>
              <input id="new-pin-input" type="password" inputMode="numeric" value={pinInput} onChange={e => setPinInput(e.target.value.replace(/\D/g,''))} className="input" placeholder="••••" maxLength={8} />
            </div>
            <div className="input-group mb-5">
              <label className="input-label">Confirm PIN</label>
              <input id="confirm-pin-input" type="password" inputMode="numeric" value={pinConfirm} onChange={e => setPinConfirm(e.target.value.replace(/\D/g,''))} className="input" placeholder="••••" maxLength={8} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowPinSetup(false)} className="btn-ghost btn-md flex-1">Cancel</button>
              <button id="save-pin-btn" onClick={handleSetPin} className="btn-primary btn-md flex-1">Set PIN</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
