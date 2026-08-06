/**
 * PinLock — shown when the app is locked and a PIN is set.
 * Numeric keypad UI for entering the PIN.
 */
import { useState, useEffect } from 'react';
import { Delete, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const MAX_DIGITS = 8;

export default function PinLock() {
  const { verifyPin, isPinSet, setPin } = useAuth();
  const [digits, setDigits]   = useState('');
  const [error,  setError]    = useState('');
  const [shake,  setShake]    = useState(false);
  const [mode,   setMode]     = useState(isPinSet ? 'enter' : 'setup'); // 'enter' | 'setup' | 'confirm'
  const [firstPin, setFirstPin] = useState('');

  // Keyboard support
  useEffect(() => {
    function onKey(e) {
      if (e.key >= '0' && e.key <= '9') addDigit(e.key);
      if (e.key === 'Backspace') removeDigit();
      if (e.key === 'Enter' && digits.length >= 4) handleConfirm();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [digits]);

  function addDigit(d) {
    if (digits.length >= MAX_DIGITS) return;
    setDigits(prev => prev + d);
    setError('');
  }

  function removeDigit() {
    setDigits(prev => prev.slice(0, -1));
    setError('');
  }

  async function handleConfirm() {
    if (digits.length < 4) { setError('PIN must be at least 4 digits'); return; }

    if (mode === 'enter') {
      const ok = await verifyPin(digits);
      if (!ok) {
        setError('Incorrect PIN. Try again.');
        setShake(true);
        setDigits('');
        setTimeout(() => setShake(false), 600);
      }
    } else if (mode === 'setup') {
      setFirstPin(digits);
      setDigits('');
      setMode('confirm');
    } else if (mode === 'confirm') {
      if (digits !== firstPin) {
        setError("PINs don't match. Try again.");
        setDigits('');
        setMode('setup');
        setFirstPin('');
      } else {
        await setPin(digits);
      }
    }
  }

  const keypad = ['1','2','3','4','5','6','7','8','9','','0','⌫'];
  const dots = 6; // display dots (max 6, rest hidden)

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-8"
      style={{ background: 'var(--bg-app)' }}
    >
      {/* Icon */}
      <div className="w-20 h-20 rounded-3xl bg-gradient-primary flex items-center justify-center mb-6 shadow-primary">
        <Lock size={36} className="text-white" strokeWidth={2} />
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold font-display mb-1" style={{ color: 'var(--text-primary)' }}>
        {mode === 'enter' ? 'Enter PIN' : mode === 'setup' ? 'Set PIN' : 'Confirm PIN'}
      </h1>
      <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
        {mode === 'enter'   ? 'Enter your PIN to continue'
        : mode === 'setup'  ? 'Choose a PIN to protect your data'
        :                     'Re-enter your PIN to confirm'}
      </p>

      {/* PIN dots */}
      <div
        className={`flex gap-4 mb-2 transition-transform ${shake ? 'animate-bounce-sm' : ''}`}
        aria-label="PIN entry dots"
      >
        {Array.from({ length: Math.min(digits.length || 4, 8) }, (_, i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full transition-all duration-200 ${
              i < digits.length
                ? 'bg-primary-500 scale-110'
                : 'border-2 border-surface-300 dark:border-surface-600'
            }`}
          />
        ))}
      </div>

      {/* Error */}
      {error && (
        <p className="text-sm text-danger-500 font-semibold mb-4 animate-fade-in">{error}</p>
      )}
      {!error && <div className="mb-6" />}

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs mb-6">
        {keypad.map((key, i) => {
          if (key === '') return <div key={i} />;
          if (key === '⌫') {
            return (
              <button
                key={i}
                id="pin-backspace"
                onClick={removeDigit}
                className="
                  h-16 rounded-2xl flex items-center justify-center text-xl
                  transition-all duration-150 active:scale-90
                  hover:bg-surface-100 dark:hover:bg-surface-800
                "
                aria-label="Backspace"
              >
                <Delete size={22} style={{ color: 'var(--text-muted)' }} />
              </button>
            );
          }
          return (
            <button
              key={i}
              id={`pin-key-${key}`}
              onClick={() => addDigit(key)}
              className="
                h-16 rounded-2xl text-xl font-bold font-display
                transition-all duration-150 active:scale-90
                hover:bg-primary-50 dark:hover:bg-primary-950/30
                hover:text-primary-500 active:bg-primary-100
              "
              style={{ color: 'var(--text-primary)', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
              aria-label={`Digit ${key}`}
            >
              {key}
            </button>
          );
        })}
      </div>

      {/* Confirm button */}
      <button
        id="pin-confirm-btn"
        onClick={handleConfirm}
        disabled={digits.length < 4}
        className="btn-primary btn-xl max-w-xs w-full"
      >
        {mode === 'enter' ? 'Unlock' : mode === 'setup' ? 'Continue' : 'Confirm PIN'}
      </button>
    </div>
  );
}
