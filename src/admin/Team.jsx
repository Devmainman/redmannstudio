import { Fragment, useState } from 'react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { Field, Spinner } from '../components/ui.jsx';
import { dateTime } from '../lib/format.js';
import { useToast } from './AdminLayout.jsx';

const ROLE_INFO = {
  owner: 'Everything, including team management',
  admin: 'Everything except managing team members',
  editor: 'Portfolio, services, packages, testimonials',
  bookings: 'Bookings, enquiries and payments',
};

export function AdminUsers() {
  const { data, loading, reload } = useApi('/users', { auth: true });
  const { user: me } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ name: '', email: '', role: 'bookings', password: '' });

  const call = async (fn, msg) => {
    try {
      await fn();
      toast(msg);
      reload();
      return true;
    } catch (e) {
      toast(e.message, true);
      return false;
    }
  };

  if (loading) return <Spinner />;
  return (
    <>
      <div className="admin-head"><h1>Team</h1></div>
      <div className="panel">
        <h2>Roles</h2>
        <dl className="kv">{Object.entries(ROLE_INFO).map(([r, d]) => <Fragment key={r}><dt style={{ textTransform: 'capitalize' }}>{r}</dt><dd>{d}</dd></Fragment>)}</dl>
      </div>
      <div className="tbl-wrap" style={{ marginTop: 18 }}>
        <table className="tbl">
          <thead><tr><th>Name</th><th>Role</th><th>Last sign-in</th><th>Active</th></tr></thead>
          <tbody>
            {data.map((u) => (
              <tr key={u.id}>
                <td>{u.name}<div className="small muted">{u.email}</div></td>
                <td>
                  <select className="select" style={{ padding: 6 }} value={u.role} disabled={u.id === me.id} onChange={(e) => call(() => api(`/users/${u.id}`, { method: 'PATCH', auth: true, body: { role: e.target.value } }), 'Role updated')}>
                    {Object.keys(ROLE_INFO).map((r) => <option key={r}>{r}</option>)}
                  </select>
                </td>
                <td className="small">{dateTime(u.lastLoginAt)}</td>
                <td><input type="checkbox" checked={u.active} disabled={u.id === me.id} onChange={() => call(() => api(`/users/${u.id}`, { method: 'PATCH', auth: true, body: { active: !u.active } }), 'Updated')} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel" style={{ marginTop: 18 }}>
        <h2>Add team member</h2>
        <div className="form-grid">
          <Field label="Name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Email"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Role">
            <select className="select" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{Object.keys(ROLE_INFO).map((r) => <option key={r}>{r}</option>)}</select>
          </Field>
          <Field label="Temporary password" hint="At least 10 characters. Ask them to change it after signing in.">
            <input className="input" type="text" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          </Field>
        </div>
        <button className="btn btn-sm" style={{ marginTop: 12 }}
          onClick={async () => (await call(() => api('/users', { method: 'POST', auth: true, body: f }), 'Team member added')) && setF({ name: '', email: '', role: 'bookings', password: '' })}>
          Add member
        </button>
      </div>
    </>
  );
}

export function AdminAccount() {
  const { user } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ currentPassword: '', newPassword: '' });
  return (
    <>
      <div className="admin-head"><h1>My account</h1></div>
      <div className="panel" style={{ maxWidth: 520 }}>
        <p>{user.name} · {user.email} · <span style={{ textTransform: 'capitalize' }}>{user.role}</span></p>
        <h2>Change password</h2>
        <div className="form">
          <Field label="Current password"><input className="input" type="password" autoComplete="current-password" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} /></Field>
          <Field label="New password" hint="At least 10 characters"><input className="input" type="password" autoComplete="new-password" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} /></Field>
          <div>
            <button className="btn btn-sm" onClick={async () => {
              try {
                await api('/auth/change-password', { method: 'POST', auth: true, body: f });
                toast('Password changed');
                setF({ currentPassword: '', newPassword: '' });
              } catch (e) {
                toast(e.message, true);
              }
            }}>Update password</button>
          </div>
        </div>
      </div>
    </>
  );
}
