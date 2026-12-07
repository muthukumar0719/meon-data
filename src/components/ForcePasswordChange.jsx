import { useState } from 'react';
import { KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TextField } from './Modal';

/** Shown instead of the app while the account still has an initial/reset password. */
export default function ForcePasswordChange() {
  const { user, changePassword, logout } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (next !== confirm) return setError('New passwords do not match');
    setBusy(true);
    setError('');
    try {
      await changePassword(current, next);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="login login--single">
      <form className="login__card card" onSubmit={submit}>
        <div className="force-pw__icon"><ShieldAlert size={26} /></div>
        <h2>Set a new password</h2>
        <p className="muted">Hi {user.name}. Your account is using a temporary password. Choose your own before continuing.</p>
        <div className="form-stack">
          <TextField id="fp-cur" label="Temporary password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required autoFocus />
          <TextField id="fp-new" label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} hint="At least 10 characters, with letters and numbers" required />
          <TextField id="fp-confirm" label="Repeat new password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </div>
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn--primary btn--block" disabled={busy}>
          {busy ? <span className="spinner spinner--sm spinner--light" /> : <><KeyRound size={17} /> Save and continue</>}
        </button>
        <button type="button" className="btn btn--ghost btn--block" onClick={logout}><LogOut size={16} /> Sign out</button>
      </form>
    </div>
  );
}
