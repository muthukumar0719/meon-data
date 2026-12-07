import { useCallback, useEffect, useState } from 'react';
import { KeyRound, RefreshCw, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { usersApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal, { TextField } from './Modal';
import { EmptyState, ErrorBanner, SkeletonRows } from './StateView';

const fmt = (d) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never');

function UserForm({ user, onClose, onSaved }) {
  const editing = !!user;
  const toast = useToast();
  const [form, setForm] = useState({ username: user?.username || '', name: user?.name || '', role: user?.role || 'viewer', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) {
        const patch = { name: form.name, role: form.role };
        if (form.password) patch.password = form.password;
        await usersApi.update(user.id, patch);
        toast(`Updated ${user.username}${form.password ? ' — password reset' : ''}`);
      } else {
        await usersApi.create(form);
        toast(`Created ${form.username}`);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={editing ? `Edit ${user.username}` : 'Add user'} subtitle={editing ? 'Leave password empty to keep it.' : 'Share the password with the user securely.'} onClose={onClose}>
      <form onSubmit={submit} className="form-stack">
        {!editing && <TextField id="uf-username" label="Username" value={form.username} onChange={set('username')} autoComplete="off" hint="Letters, numbers, . _ @ -" required />}
        <TextField id="uf-name" label="Full name" value={form.name} onChange={set('name')} required />
        <div className="form-field">
          <label className="field__label" htmlFor="uf-role">Role</label>
          <select id="uf-role" className="input" value={form.role} onChange={set('role')}>
            <option value="viewer">Viewer — view, search and export data</option>
            <option value="admin">Admin — also manages users</option>
          </select>
        </div>
        <TextField id="uf-pass" label={editing ? 'New password (optional)' : 'Password'} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} hint="At least 10 characters, with letters and numbers" required={!editing} />
        {error && <p className="form-error">{error}</p>}
        <div className="modal__foot">
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" disabled={busy}>{busy ? <span className="spinner spinner--sm spinner--light" /> : editing ? 'Save changes' : 'Create user'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function UsersPage() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | user

  const load = useCallback(async () => {
    setError('');
    try { setUsers(await usersApi.list()); } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const toggleActive = async (u) => {
    try {
      await usersApi.update(u.id, { active: !u.active });
      toast(`${u.username} ${u.active ? 'disabled and signed out' : 'enabled'}`);
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <div className="page">
      <section className="page-head">
        <div>
          <p className="eyebrow">Administration</p>
          <h2 className="page-title">User Management</h2>
          <p className="page-sub">Who can sign in to the dashboard. Every sign-in and export is recorded in the audit log.</p>
        </div>
        <div className="page-head__actions">
          <button className="icon-btn icon-btn--bordered" onClick={load} aria-label="Refresh" title="Refresh"><RefreshCw size={17} /></button>
          <button className="btn btn--primary" onClick={() => setEditing('new')}><UserPlus size={17} />Add user</button>
        </div>
      </section>

      <ErrorBanner message={error} onRetry={load} onDismiss={() => setError('')} />

      <section className="card table-card">
        <div className="table-card__head">
          <div className="table-card__title">
            <span className="table-card__icon"><Users size={18} /></span>
            <div><h3>Accounts</h3><small>{users ? `${users.length} user${users.length === 1 ? '' : 's'}` : 'Loading…'}</small></div>
          </div>
        </div>
        <div className="table-card__body" style={{ minHeight: 200 }}>
          {!users ? <SkeletonRows cols={5} rows={3} /> : !users.length ? (
            <EmptyState icon={Users} title="No users" text="Add the first account." />
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Username</th><th>Name</th><th>Role</th><th>Status</th><th>Last sign-in</th><th /></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="mono">{u.username}{u.id === me.id && <span className="tag tag--xlsx" style={{ marginLeft: 8 }}>you</span>}</td>
                      <td className="strong">{u.name}</td>
                      <td>{u.role === 'admin' ? <span className="badge badge--info"><ShieldCheck size={12} />Admin</span> : <span className="badge badge--muted">Viewer</span>}</td>
                      <td><span className={`badge badge--${u.active ? 'success' : 'danger'}`}>{u.active ? 'Active' : 'Disabled'}</span></td>
                      <td>{fmt(u.lastLoginAt)}</td>
                      <td className="row-actions">
                        <button className="btn btn--ghost btn--sm" onClick={() => setEditing(u)}><KeyRound size={14} />Edit</button>
                        {u.id !== me.id && (
                          <button className={`btn btn--sm ${u.active ? 'btn--danger-soft' : 'btn--ghost'}`} onClick={() => toggleActive(u)}>
                            {u.active ? 'Disable' : 'Enable'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {editing && <UserForm user={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}
