import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { School } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { DEMO_ACCOUNTS } from '../services/api.js';

/**
 * /demo?role=student|lecturer|staff|manager|admin: signs straight in to that role's
 * demo account, so a "Try it" link lands on the dashboard with no login form.
 * The hosted backend sleeps when idle, so it says so while it wakes.
 */
export default function Demo() {
  const [params] = useSearchParams();
  const { demoLogin } = useAuth();
  const navigate = useNavigate();
  const started = useRef(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const key = (params.get('role') || 'student').toLowerCase();
  const label = (DEMO_ACCOUNTS[key] || DEMO_ACCOUNTS.student).label.toLowerCase();

  useEffect(() => {
    if (started.current) return undefined;
    started.current = true;
    const id = setTimeout(() => setSlow(true), 4000);
    demoLogin(key)
      .then(() => navigate('/dashboard', { replace: true }))
      .catch((err) => setError(err.message || 'The demo could not start.'))
      .finally(() => clearTimeout(id));
    return () => clearTimeout(id);
  }, [key, demoLogin, navigate]);

  return (
    <main className="auth-page" aria-busy={!error}>
      <section className="auth-card" style={{ textAlign: 'center' }}>
        <div className="auth-icon"><School size={24} /></div>
        {error ? (
          <>
            <h2>The demo didn't start</h2>
            <div className="alert error">{error}</div>
            <button className="primary-button" type="button" onClick={() => window.location.reload()}>Try again</button>
            <p className="auth-switch"><Link to="/login">Pick another demo role</Link></p>
          </>
        ) : (
          <>
            <h2>Opening the Smart Campus demo…</h2>
            <p role="status">
              {slow
                ? 'Waking up the demo server. The first sign-in can take up to a minute.'
                : `Signing you in as a demo ${label}. No password needed.`}
            </p>
          </>
        )}
      </section>
    </main>
  );
}
