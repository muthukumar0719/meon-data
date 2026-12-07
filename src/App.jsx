import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MeonDataPage from './components/MeonDataPage';
import UsersPage from './components/UsersPage';
import Login from './components/Login';
import ForcePasswordChange from './components/ForcePasswordChange';
import { useAuth } from './context/AuthContext';

const pageFromHash = () => (window.location.hash === '#users' ? 'users' : 'data');

export default function App() {
  const { user, checking } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [page, setPage] = useState(pageFromHash);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (checking) return <div className="boot"><span className="spinner" /></div>;
  if (!user) return <Login />;
  if (user.mustChangePassword) return <ForcePasswordChange />;

  const isAdmin = user.role === 'admin';
  const current = page === 'users' && isAdmin ? 'users' : 'data';

  return (
    <div className={`shell ${collapsed ? 'is-collapsed' : ''}`}>
      <Sidebar open={menuOpen} collapsed={collapsed} onClose={() => setMenuOpen(false)} page={current} isAdmin={isAdmin} />
      <div className="shell__main">
        <Header collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} onOpenMenu={() => setMenuOpen(true)} />
        <main className="content">
          {/* Keep the data page mounted so its table/search/columns survive a visit to Users. */}
          <div hidden={current !== 'data'}><MeonDataPage /></div>
          {current === 'users' && <UsersPage />}
        </main>
      </div>
    </div>
  );
}
