import { useAuth } from '../context/AuthContext.jsx';
import { isOfflineDemo } from '../services/api.js';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';

export default function Layout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-shell">
        <DemoBanner />
        <Navbar />
        <main className="page-shell">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/** Shown in a demo session: what the visitor is looking at, and that nothing is saved. */
function DemoBanner() {
  const { user, isDemo, logout } = useAuth();
  if (!isDemo) return null;
  return (
    <div className="demo-banner" role="note">
      <span>
        Demo as <b>{user?.fullName || 'a campus user'}</b>
        {isOfflineDemo() ? ': sample data, changes are not saved.' : ': a shared demo account.'}
      </span>
      <button type="button" onClick={() => { logout(); window.location.assign('/login'); }}>Switch role</button>
    </div>
  );
}
