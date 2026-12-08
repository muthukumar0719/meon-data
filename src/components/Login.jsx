import { useState } from 'react';
import { ArrowRight, Database, Lock, Moon, Search, Sun, User, Download, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API_CONFIGURED, BACKEND_NOT_CONNECTED } from '../api/client';

export default function Login() {
  const { login, notice } = useAuth();
  const { theme, setTheme } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <button className="icon-btn icon-btn--bordered login__theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="login__hero">
        <div className="login__orb login__orb--a" />
        <div className="login__orb login__orb--b" />
        <div className="brand-mark brand-mark--lg"><Database size={26} /></div>
        <h1>Your legacy KYC data,<br /><span>simple to find.</span></h1>
        <p>Browse every archived MEON table, search across client records and export exactly the columns you need.</p>
        <ul>
          <li><Search size={16} /> Search by client code, PAN, email or mobile</li>
          <li><Database size={16} /> 13 legacy tables in one place</li>
          <li><Download size={16} /> CSV export of filtered results</li>
        </ul>
      </div>

      <form className="login__card card" onSubmit={submit}>
        <h2>Sign in</h2>
        <p className="muted">Old Data Dashboard · KYC Archive</p>

        {!API_CONFIGURED && <div className="notice notice--warn" role="status"><Info size={16} />Preview: {BACKEND_NOT_CONNECTED}</div>}
        {notice && <div className="notice"><Info size={16} />{notice}</div>}

        <label className="field__label" htmlFor="u">Username</label>
        <div className="search-box"><User size={17} className="search-box__icon" /><input id="u" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required autoFocus /></div>

        <label className="field__label" htmlFor="p">Password</label>
        <div className="search-box"><Lock size={17} className="search-box__icon" /><input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></div>

        {error && <p className="form-error">{error}</p>}

        <button className="btn btn--primary btn--block" disabled={busy}>
          {busy ? <span className="spinner spinner--sm spinner--light" /> : <>Sign in <ArrowRight size={17} /></>}
        </button>
        <p className="hint">Accounts are created by an administrator.</p>
      </form>
    </div>
  );
}
