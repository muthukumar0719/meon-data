import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { authApi } from '../api/services';
import { setUnauthorizedHandler, tokenStore } from '../api/client';

const AuthContext = createContext(null);
const EXP_KEY = 'odd-token-exp';
const readExp = () => { try { return localStorage.getItem(EXP_KEY); } catch { return null; } };
const writeExp = (v) => { try { v ? localStorage.setItem(EXP_KEY, v) : localStorage.removeItem(EXP_KEY); } catch { /* ignore */ } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => !!tokenStore.get());
  const [notice, setNotice] = useState('');
  const expiryTimer = useRef(null);

  const clear = useCallback((message = '') => {
    clearTimeout(expiryTimer.current);
    tokenStore.set(null);
    writeExp(null);
    setUser(null);
    setNotice(message);
  }, []);

  // Sign out automatically when the token expires, even if the tab is idle.
  const scheduleExpiry = useCallback((expiresAt) => {
    clearTimeout(expiryTimer.current);
    const ms = new Date(expiresAt).getTime() - Date.now();
    if (Number.isFinite(ms)) {
      expiryTimer.current = setTimeout(() => clear('Your session has expired. Please sign in again.'), Math.min(Math.max(ms, 0), 2 ** 31 - 1));
    }
  }, [clear]);

  const storeSession = useCallback(({ token, expiresAt }) => {
    tokenStore.set(token);
    writeExp(expiresAt);
    scheduleExpiry(expiresAt);
  }, [scheduleExpiry]);

  useEffect(() => {
    setUnauthorizedHandler(() => clear('Your session has expired. Please sign in again.'));
    if (!tokenStore.get()) return;
    const exp = readExp();
    if (exp) scheduleExpiry(exp);
    authApi.me()
      .then(setUser)
      .catch(() => { tokenStore.set(null); writeExp(null); })
      .finally(() => setChecking(false));
    return () => clearTimeout(expiryTimer.current);
  }, [clear, scheduleExpiry]);

  const login = async (username, password) => {
    const session = await authApi.login(username, password);
    storeSession(session);
    setNotice('');
    setUser(session.user);
  };

  const logout = async () => {
    try { await authApi.logout(); } catch { /* still sign out locally */ }
    clear('You have been signed out.');
  };

  const changePassword = async (currentPassword, newPassword) => {
    const session = await authApi.changePassword(currentPassword, newPassword);
    storeSession(session);
    if (session.user) setUser(session.user); // clears mustChangePassword
  };

  return (
    <AuthContext.Provider value={{ user, checking, notice, login, logout, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
