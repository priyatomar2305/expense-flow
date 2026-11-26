import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('expenseflow_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.data.user))
      .catch(() => localStorage.removeItem('expenseflow_token'))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user, loading,
    async login(credentials) {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('expenseflow_token', data.data.token);
      setUser(data.data.user);
      return data.data.user;
    },
    async register(details) {
      const { data } = await api.post('/auth/register', details);
      localStorage.setItem('expenseflow_token', data.data.token);
      setUser(data.data.user);
      return data.data.user;
    },
    async logout() {
      try { await api.post('/auth/logout'); } catch { /* token is still removed locally */ }
      localStorage.removeItem('expenseflow_token');
      setUser(null);
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
