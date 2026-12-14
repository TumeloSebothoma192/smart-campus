import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LockKeyhole, School } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

import { DEMO_ACCOUNTS } from '../services/api.js';

export default function Login() {
  const [form, setForm] = useState({ username: 'admin@campus.local', password: 'admin123' });
  const [localError, setLocalError] = useState('');
  const { login, demoLogin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    setLocalError('');
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setLocalError(err.message);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-hero">
        <div className="auth-brand"><School size={28} /> Smart Campus</div>
        <h1>One portal for rooms, modules, support, and campus operations.</h1>
        <p>A role-based campus portal: React frontend, Java EE REST backend. Pick a demo role to look around.</p>
      </section>

      <section className="auth-card">
        <div className="auth-icon"><LockKeyhole size={24} /></div>
        <h2>Sign in</h2>
        <p>Use a demo account or your registered campus profile.</p>
        {localError && <div className="alert error">{localError}</div>}
        <form className="form-stack" onSubmit={submit}>
          <label>Username or email</label>
          <input value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} required />
          <label>Password</label>
          <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          <button className="primary-button" disabled={loading}>{loading ? 'Signing in...' : 'Open Dashboard'}</button>
        </form>
        <p className="demo-heading">Or try it instantly as:</p>
        <div className="demo-list">
          {Object.entries(DEMO_ACCOUNTS).map(([key, demo]) => (
            <button key={key} type="button" disabled={loading}
              onClick={async () => { await demoLogin(key); navigate('/dashboard', { replace: true }); }}>
              {demo.label}
            </button>
          ))}
        </div>
        <p className="auth-switch">No account? <Link to="/register">Register here</Link></p>
      </section>
    </main>
  );
}
