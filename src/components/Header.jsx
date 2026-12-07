import { useState } from 'react';
import { KeyRound, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import ChangePasswordModal from './ChangePasswordModal';

export default function Header({ collapsed, onToggleCollapse, onOpenMenu }) {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [changingPw, setChangingPw] = useState(false);
  const initials = (user?.name || 'U').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button className="icon-btn topbar__menu" onClick={onOpenMenu} aria-label="Open menu"><Menu size={20} /></button>
        <button className="icon-btn topbar__collapse" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        </button>
        <h1 className="topbar__title">Old Data <span className="text-gradient">Dashboard</span></h1>
      </div>

      <div className="topbar__right">
        <div className="theme-switch" role="radiogroup" aria-label="Theme">
          <span className={`theme-switch__thumb ${theme === 'dark' ? 'is-right' : ''}`} />
          <button role="radio" aria-checked={theme === 'light'} className={theme === 'light' ? 'is-active' : ''} onClick={() => setTheme('light')}>
            <Sun size={15} /><span>Light</span>
          </button>
          <button role="radio" aria-checked={theme === 'dark'} className={theme === 'dark' ? 'is-active' : ''} onClick={() => setTheme('dark')}>
            <Moon size={15} /><span>Dark</span>
          </button>
        </div>

        <button className="user-chip" onClick={() => setChangingPw(true)} title="Change password">
          <span className="avatar">{initials}</span>
          <span className="user-chip__text">
            <strong>{user?.name}</strong>
            <small>{user?.role === 'admin' ? 'Administrator' : 'Viewer'} · {user?.username}</small>
          </span>
          <KeyRound size={14} className="user-chip__key" />
        </button>

        <button className="btn btn--ghost btn--logout" onClick={logout}>
          <LogOut size={16} /><span>Logout</span>
        </button>
      </div>
      {changingPw && <ChangePasswordModal onClose={() => setChangingPw(false)} />}
    </header>
  );
}
