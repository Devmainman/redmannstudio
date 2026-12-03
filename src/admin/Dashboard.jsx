import { Link } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { Pill, Spinner } from '../components/ui.jsx';
import { naira, prettyDate, prettyTime } from '../lib/format.js';
import { useAuth } from '../lib/AuthContext.jsx';

export default function Dashboard() {
  const { user, can } = useAuth();
  const { data, loading } = useApi('/dashboard', { auth: true });
  if (loading || !data) return <Spinner />;
  const b = data.bookings;
  const maxRev = Math.max(1, ...data.revenueByMonth.map((r) => r.total));

  return (
    <>
      <div className="admin-head">
        <h1>Good day, {user.name.split(' ')[0]}</h1>
      </div>
      <div className="stats">
        <Link to="/admin/bookings?status=requested" className="stat"><div className="n">{b.requested || 0}</div><div className="l">Requests to review</div></Link>
        <Link to="/admin/bookings?status=approved" className="stat"><div className="n">{b.approved || 0}</div><div className="l">Awaiting deposit</div></Link>
        <Link to="/admin/bookings?status=confirmed" className="stat"><div className="n">{b.confirmed || 0}</div><div className="l">Confirmed</div></Link>
        <Link to="/admin/enquiries" className="stat"><div className="n">{data.newEnquiries}</div><div className="l">New enquiries</div></Link>
        <Link to="/admin/projects" className="stat"><div className="n">{data.projects}</div><div className="l">Portfolio projects</div></Link>
      </div>

      {can('bookings') && (
        <div className="split" style={{ gap: 18, alignItems: 'start' }}>
          <div className="panel">
            <h2>Upcoming sessions</h2>
            {data.upcoming.length === 0 ? (
              <p className="muted small">No upcoming approved or confirmed sessions.</p>
            ) : (
              <table className="tbl">
                <tbody>
                  {data.upcoming.map((u) => (
                    <tr key={u._id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{prettyDate(u.date)}<div className="small muted">{prettyTime(u.time)}</div></td>
                      <td>{u.client.name}<div className="small muted">{u.title}</div></td>
                      <td><Pill value={u.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="panel">
            <h2>Payments received</h2>
            {data.revenueByMonth.length === 0 ? (
              <p className="muted small">No payments yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {data.revenueByMonth.map((r) => (
                  <div key={r._id}>
                    <div className="small" style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{prettyDate(`${r._id}-01`, { month: 'long', year: 'numeric' })}</span>
                      <strong>{naira(r.total)}</strong>
                    </div>
                    <div style={{ height: 6, background: 'var(--ivory-2)', borderRadius: 3 }}>
                      <div style={{ width: `${(r.total / maxRev) * 100}%`, height: '100%', background: 'var(--oxblood)', borderRadius: 3 }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
