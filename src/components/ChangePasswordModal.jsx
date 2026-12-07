import { useState } from 'react';
import Modal, { TextField } from './Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ChangePasswordModal({ onClose }) {
  const { changePassword } = useAuth();
  const toast = useToast();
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
      toast('Password changed. Other sessions were signed out.');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Change password" subtitle="This signs you out on every other device." onClose={onClose}>
      <form onSubmit={submit} className="form-stack">
        <TextField id="cp-cur" label="Current password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
        <TextField id="cp-new" label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} hint="At least 10 characters, with letters and numbers" required />
        <TextField id="cp-confirm" label="Repeat new password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        {error && <p className="form-error">{error}</p>}
        <div className="modal__foot">
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" disabled={busy}>{busy ? <span className="spinner spinner--sm spinner--light" /> : 'Change password'}</button>
        </div>
      </form>
    </Modal>
  );
}
