/**
 * AuthContext — PIN Lock authentication.
 * PIN is stored as a SHA-256 hash in localStorage (never plaintext).
 * Set VITE_ENABLE_PIN_LOCK=false in .env to disable entirely.
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const PIN_ENABLED = import.meta.env.VITE_ENABLE_PIN_LOCK === 'true';
const STORAGE_KEY_HASH = 'et-pin-hash';
const STORAGE_KEY_AUTH = 'et-auth-ts';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours

/** SHA-256 hash of a string using the WebCrypto API */
async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray  = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(!PIN_ENABLED);
  const [isPinSet, setIsPinSet] = useState(false);
  const [isLocked, setIsLocked] = useState(PIN_ENABLED);

  useEffect(() => {
    if (!PIN_ENABLED) return;

    const pinHash = localStorage.getItem(STORAGE_KEY_HASH);
    setIsPinSet(!!pinHash);

    // Check if already authenticated this session
    const authTs = localStorage.getItem(STORAGE_KEY_AUTH);
    if (authTs && Date.now() - parseInt(authTs) < SESSION_DURATION_MS) {
      setIsAuthenticated(true);
      setIsLocked(false);
    }
  }, []);

  /** Set a new PIN (first-time setup or reset). */
  const setPin = useCallback(async (pin) => {
    const hash = await sha256(pin);
    localStorage.setItem(STORAGE_KEY_HASH, hash);
    localStorage.setItem(STORAGE_KEY_AUTH, String(Date.now()));
    setIsPinSet(true);
    setIsAuthenticated(true);
    setIsLocked(false);
  }, []);

  /** Verify PIN and unlock if correct. Returns true on success. */
  const verifyPin = useCallback(async (pin) => {
    const storedHash = localStorage.getItem(STORAGE_KEY_HASH);
    if (!storedHash) return false;
    const hash = await sha256(pin);
    if (hash === storedHash) {
      localStorage.setItem(STORAGE_KEY_AUTH, String(Date.now()));
      setIsAuthenticated(true);
      setIsLocked(false);
      return true;
    }
    return false;
  }, []);

  /** Lock the app (clear session timestamp). */
  const lock = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY_AUTH);
    setIsAuthenticated(false);
    setIsLocked(true);
  }, []);

  /** Remove PIN entirely. */
  const clearPin = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY_HASH);
    localStorage.removeItem(STORAGE_KEY_AUTH);
    setIsPinSet(false);
    setIsAuthenticated(true);
    setIsLocked(false);
  }, []);

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      isPinSet,
      isLocked,
      pinEnabled: PIN_ENABLED,
      setPin,
      verifyPin,
      lock,
      clearPin,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
