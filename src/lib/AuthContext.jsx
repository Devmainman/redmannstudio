import { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from './api.js';

const AuthContext = createContext(null);

// Mirrors backend PERMISSIONS map
const PERMISSIONS = {
  content: ['owner', 'admin', 'editor'],
  bookings: ['owner', 'admin', 'bookings'],
  settings: ['owner', 'admin'],
  users: ['owner'],
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(tokenStore.get()));

  useEffect(() => {
    if (tokenStore.get()) {
      api('/auth/me', { auth: true })
        .then((d) => setUser(d.user))
        .catch(() => tokenStore.clear())
        .finally(() => setChecking(false));
    }
    const onLogout = () => setUser(null);
    window.addEventListener('redmann:logout', onLogout);
    return () => window.removeEventListener('redmann:logout', onLogout);
  }, []);

  const login = async (email, password) => {
    const { token, user } = await api('/auth/login', { method: 'POST', body: { email, password } });
    tokenStore.set(token);
    setUser(user);
    return user;
  };
  const logout = () => {
    tokenStore.clear();
    setUser(null);
  };
  const can = (perm) => Boolean(user && PERMISSIONS[perm]?.includes(user.role));

  return <AuthContext.Provider value={{ user, checking, login, logout, can }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
