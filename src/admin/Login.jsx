import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import { Field } from '../components/ui.jsx';
import { useMeta } from '../lib/hooks.js';
import './admin.css';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [st, setSt] = useState({ busy: false, error: null });
  useMeta('Sign in');
  if (user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setSt({ busy: true, error: null });
    try {
      await login(f.email, f.password);
      nav(loc.state?.from || '/admin', { replace: true });
    } catch (err) {
      setSt({ busy: false, error: err.message });
    }
  };

  return (
    <div className="login-wrap">
      <form className="login-card form" onSubmit={submit}>
        <div>
          <span className="logo-word" style={{ fontFamily: 'var(--serif)', fontSize: 32 }}><b style={{ color: 'var(--oxblood)' }}>RED</b>mann</span>
          <p className="muted small" style={{ margin: '4px 0 0' }}>Studio admin</p>
        </div>
        <Field label="Email"><input className="input" type="email" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password"><input className="input" type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        {st.error && <div className="alert alert-error">{st.error}</div>}
        <button className="btn" disabled={st.busy}>{st.busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
