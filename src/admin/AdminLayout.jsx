import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import { useMeta } from '../lib/hooks.js';
import { Spinner } from '../components/ui.jsx';
import './admin.css';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

const LINKS = [
  ['/admin', 'Overview', null],
  ['/admin/bookings', 'Bookings', 'bookings'],
  ['/admin/enquiries', 'Enquiries', 'bookings'],
  ['/admin/projects', 'Portfolio', 'content'],
  ['/admin/services', 'Services', 'content'],
  ['/admin/packages', 'Packages', 'content'],
  ['/admin/testimonials', 'Testimonials', 'content'],
  ['/admin/settings', 'Site settings', 'settings'],
  ['/admin/users', 'Team', 'users'],
  ['/admin/account', 'My account', null],
];

export default function AdminLayout() {
  const { user, checking, logout, can } = useAuth();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const { pathname } = useLocation();
  useMeta('Admin');
  useEffect(() => setOpen(false), [pathname]);

  const notify = useCallback((msg, err = false) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 3500);
  }, []);

  if (checking) return <Spinner />;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: pathname }} />;

  return (
    <ToastCtx.Provider value={notify}>
      <div className="admin-top">
        <span style={{ fontFamily: 'var(--serif)', fontSize: 22 }}>REDmann Admin</span>
        <button onClick={() => setOpen(!open)}>Menu</button>
      </div>
      <div className="admin">
        <aside className={`admin-side ${open ? 'open' : ''}`}>
          <div className="brand">
            <span className="logo-word" style={{ fontFamily: 'var(--serif)' }}><b>RED</b>mann</span>
            <div className="small" style={{ letterSpacing: '.2em', fontSize: 10, textTransform: 'uppercase' }}>Studio admin</div>
          </div>
          {LINKS.filter(([, , perm]) => !perm || can(perm)).map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'}>{label}</NavLink>
          ))}
          <a href="/" target="_blank" rel="noreferrer">View website ↗</a>
          <div className="grow" />
          <div className="me">
            <div style={{ color: 'var(--ivory)' }}>{user.name}</div>
            <div style={{ textTransform: 'capitalize', marginBottom: 6 }}>{user.role}</div>
            <button onClick={logout}>Sign out</button>
          </div>
        </aside>
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
      {toast && <div className={`toast ${toast.err ? 'err' : ''}`}>{toast.msg}</div>}
    </ToastCtx.Provider>
  );
}

export function RequirePerm({ perm, children }) {
  const { can } = useAuth();
  if (!can(perm)) return <div className="panel">You don't have access to this area. Ask the studio owner to update your role.</div>;
  return children;
}
