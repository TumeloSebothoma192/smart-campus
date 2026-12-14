import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { School } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * /demo?role=student|lecturer|staff|manager|admin: signs straight in to that role's
 * demo account, so a "Try it" link lands on the dashboard with no login form.
 */
export default function Demo() {
  const [params] = useSearchParams();
  const { demoLogin } = useAuth();
  const navigate = useNavigate();
  const started = useRef(false);
  const role = (params.get('role') || 'student').toLowerCase();

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    demoLogin(role).then(() => navigate('/dashboard', { replace: true }));
  }, [role, demoLogin, navigate]);

  return (
    <main className="auth-page" aria-busy="true">
      <section className="auth-card" style={{ textAlign: 'center' }}>
        <div className="auth-icon"><School size={24} /></div>
        <h2>Opening the Smart Campus demo…</h2>
        <p>Signing you in as a demo {role}. No password needed.</p>
      </section>
    </main>
  );
}
