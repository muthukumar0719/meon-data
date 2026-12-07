import { Database, Users, X } from 'lucide-react';

export default function Sidebar({ open, collapsed, onClose, page, isAdmin }) {
  const items = [
    { id: 'data', label: 'MEON Data', icon: Database, section: 'Data Management' },
    ...(isAdmin ? [{ id: 'users', label: 'User Management', icon: Users, section: 'Administration' }] : []),
  ];

  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden />
      <aside className={`sidebar ${open ? 'is-open' : ''} ${collapsed ? 'is-collapsed' : ''}`}>
        <div className="sidebar__brand">
          <div className="brand-mark"><Database size={20} /></div>
          <div className="brand-text">
            <strong>Old Data</strong>
            <span>KYC Archive</span>
          </div>
          <button className="icon-btn sidebar__close" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>

        <nav className="sidebar__nav">
          {items.map((it, i) => (
            <div key={it.id}>
              {(i === 0 || items[i - 1].section !== it.section) && <p className="sidebar__label">{it.section}</p>}
              <a
                href={`#${it.id}`}
                className={`nav-item ${page === it.id ? 'is-active' : ''}`}
                title={it.label}
                aria-current={page === it.id ? 'page' : undefined}
                onClick={onClose}
              >
                <span className="nav-item__icon"><it.icon size={18} /></span>
                <span className="nav-item__text">{it.label}</span>
              </a>
            </div>
          ))}
        </nav>

        <div className="sidebar__foot">
          <div className="sidebar__card">
            <span className="pulse-dot" />
            <div>
              <strong>PostgreSQL · meon_data</strong>
              <span>13 legacy MEON tables</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
