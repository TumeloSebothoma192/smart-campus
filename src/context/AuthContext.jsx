import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, apiError, unwrap, DEMO_ACCOUNTS, OFFLINE_DEMO_TOKEN } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('smartCampusToken') || '');
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('smartCampusUser');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || user) return;
    api.get('/api/auth/me')
      .then((response) => {
        setUser(response.data);
        localStorage.setItem('smartCampusUser', JSON.stringify(response.data));
      })
      .catch(() => logout());
  }, [token]);

  async function login(credentials) {
    setLoading(true);
    setError('');
    try {
      const data = unwrap(await api.post('/api/auth/login', credentials));
      localStorage.setItem('smartCampusToken', data.token);
      localStorage.setItem('smartCampusUser', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      const message = apiError(err);
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }

  /**
   * One-click demo sign-in for a role. Uses the real backend when it answers; when
   * no backend is reachable (the hosted demo), opens an offline demo session so the
   * app runs on its built-in sample data instead of failing at the login screen.
   */
  async function demoLogin(roleKey) {
    const demo = DEMO_ACCOUNTS[roleKey] || DEMO_ACCOUNTS.student;
    setLoading(true);
    setError('');
    try {
      const data = unwrap(await api.post('/api/auth/login', { username: demo.username, password: demo.password }, { timeout: 6000 }));
      if (!data?.token || !data?.user) throw new Error('no session');
      localStorage.setItem('smartCampusToken', data.token);
      localStorage.setItem('smartCampusUser', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch {
      const offline = { id: `demo-${roleKey}`, fullName: `${demo.label} (demo)`, email: demo.username, role: demo.role, demo: true };
      localStorage.setItem('smartCampusToken', OFFLINE_DEMO_TOKEN);
      localStorage.setItem('smartCampusUser', JSON.stringify(offline));
      setToken(OFFLINE_DEMO_TOKEN);
      setUser(offline);
      return offline;
    } finally {
      setLoading(false);
    }
  }

  async function register(payload) {
    setLoading(true);
    setError('');
    try {
      const data = unwrap(await api.post('/api/auth/register', payload));
      localStorage.setItem('smartCampusToken', data.token);
      localStorage.setItem('smartCampusUser', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      const message = apiError(err);
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem('smartCampusToken');
    localStorage.removeItem('smartCampusUser');
    setToken('');
    setUser(null);
  }

  const value = useMemo(() => ({
    token,
    user,
    isAuthenticated: Boolean(token && user),
    loading,
    error,
    login,
    demoLogin,
    isDemo: token === OFFLINE_DEMO_TOKEN || Boolean(user?.email?.endsWith('@campus.local')),
    register,
    logout,
  }), [token, user, loading, error]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
