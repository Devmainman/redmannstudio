import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, qs } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { Field, Pill, Spinner } from '../components/ui.jsx';
import { dateTime, naira, prettyDate, prettyTime } from '../lib/format.js';
import { useToast } from './AdminLayout.jsx';

const ACTIONS = {
  requested: [['approved', 'Approve & send payment link'], ['declined', 'Decline'], ['cancelled', 'Cancel']],
  approved: [['cancelled', 'Cancel'], ['requested', 'Back to requested']],
  confirmed: [['completed', 'Mark completed'], ['cancelled', 'Cancel']],
  cancelled: [['requested', 'Reopen']],
  declined: [['requested', 'Reopen']],
  completed: [],
};

function BookingDrawer({ id, onClose, onChanged }) {
  const toast = useToast();
  const [b, setB] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [edit, setEdit] = useState({});
  const [pay, setPay] = useState({ amount: '', kind: 'deposit', note: '' });

  useEffect(() => {
    api(`/bookings/${id}`, { auth: true }).then((d) => {
      setB(d);
      setEdit({ date: d.date || '', time: d.time || '', location: d.location || '', adminNotes: d.adminNotes || '', adjustments: d.pricing?.adjustments || 0 });
    });
  }, [id]);

  const run = async (fn, okMsg) => {
    setBusy(true);
    try {
      const d = await fn();
      setB(d);
      onChanged();
      toast(okMsg);
    } catch (err) {
      toast(err.message, true);
    } finally {
      setBusy(false);
    }
  };

  if (!b) return <div className="drawer"><Spinner /></div>;
  const site = window.location.origin;
  const payLink = `${site}/pay?ref=${b.reference}&email=${encodeURIComponent(b.client.email)}`;

  return (
    <>
      <div className="drawer-bg" onClick={onClose} />
      <div className="drawer">
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <span className="eyebrow">{b.reference}</span>
        <h2>{b.client.name}</h2>
        <p className="muted">{b.title}</p>
        <p><Pill value={b.status} /> <Pill value={b.paymentStatus} /></p>

        <div className="panel">
          <dl className="kv">
            <dt>Date</dt><dd>{b.date ? `${prettyDate(b.date)} · ${prettyTime(b.time)} (${b.durationHours}h)` : 'To be agreed'}</dd>
            <dt>Email</dt><dd><a className="link" href={`mailto:${b.client.email}`}>{b.client.email}</a></dd>
            <dt>Phone</dt><dd><a className="link" href={`https://wa.me/${b.client.phone.replace(/\D/g, '').replace(/^0/, '234')}`} target="_blank" rel="noreferrer">{b.client.phone}</a></dd>
            {b.setting && <><dt>Setting</dt><dd style={{ textTransform: 'capitalize' }}>{b.setting}</dd></>}
            {b.location && <><dt>Location</dt><dd>{b.location}</dd></>}
            {b.packageSnapshot?.name && <><dt>Package</dt><dd>{b.packageSnapshot.looks} looks · {b.packageSnapshot.editedImages} edits{b.extraImages ? ` + ${b.extraImages} extra` : ''}</dd></>}
            {b.requirements && <><dt>Requirements</dt><dd>{b.requirements}</dd></>}
          </dl>
        </div>

        <div className="panel">
          <h2>Pricing & payments</h2>
          <dl className="kv">
            <dt>Package</dt><dd>{naira(b.pricing.base)}</dd>
            {b.pricing.extras > 0 && <><dt>Extra edits</dt><dd>{naira(b.pricing.extras)}</dd></>}
            {b.pricing.adjustments !== 0 && <><dt>Adjustments</dt><dd>{naira(b.pricing.adjustments)}</dd></>}
            <dt>Total</dt><dd><strong>{naira(b.pricing.total)}</strong></dd>
            <dt>Deposit ({b.pricing.depositPercent}%)</dt><dd>{naira(b.pricing.deposit)}</dd>
            <dt>Paid</dt><dd>{naira(b.amountPaid)}</dd>
            <dt>Outstanding</dt><dd>{naira(Math.max(0, b.pricing.total - b.amountPaid))}</dd>
          </dl>
          {b.payments.length > 0 && (
            <table className="tbl" style={{ marginTop: 14 }}>
              <tbody>
                {b.payments.map((p) => (
                  <tr key={p.reference}>
                    <td className="small">{p.reference}<div className="muted">{dateTime(p.paidAt || p.createdAt)}</div></td>
                    <td>{p.kind}</td>
                    <td>{naira(p.amount)}</td>
                    <td><Pill value={p.status === 'success' ? 'paid' : p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {['approved', 'confirmed'].includes(b.status) && (
            <>
              <p className="small" style={{ marginTop: 14 }}>
                Client payment link: <a className="link" href={payLink} target="_blank" rel="noreferrer">open</a>{' '}
                <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(payLink).then(() => toast('Link copied'))}>Copy</button>
              </p>
              <div className="form-grid" style={{ marginTop: 10 }}>
                <Field label="Record offline payment (₦)"><input className="input" type="number" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></Field>
                <Field label="Type">
                  <select className="select" value={pay.kind} onChange={(e) => setPay({ ...pay, kind: e.target.value })}>
                    <option value="deposit">Deposit</option>
                    <option value="balance">Balance</option>
                  </select>
                </Field>
              </div>
              <button
                className="btn btn-sm"
                style={{ marginTop: 10 }}
                disabled={busy || !pay.amount}
                onClick={() =>
                  run(() => api(`/bookings/${b._id}/payments`, { method: 'POST', auth: true, body: pay }), 'Payment recorded').then(() =>
                    setPay({ amount: '', kind: 'balance', note: '' })
                  )
                }
              >
                Record transfer / cash
              </button>
            </>
          )}
        </div>

        <div className="panel">
          <h2>Update status</h2>
          <Field label="Note to include (optional)"><input className="input" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <div className="btn-row" style={{ marginTop: 12 }}>
            {(ACTIONS[b.status] || []).map(([s, label]) => (
              <button
                key={s}
                className={s === 'approved' || s === 'completed' ? 'btn btn-sm' : 'btn btn-ghost btn-sm'}
                disabled={busy}
                onClick={() => run(() => api(`/bookings/${b._id}/status`, { method: 'POST', auth: true, body: { status: s, note } }), `Booking ${s}`)}
              >
                {label}
              </button>
            ))}
          </div>
          {b.status === 'approved' && <p className="small muted" style={{ marginTop: 10 }}>The booking becomes confirmed automatically once the deposit is paid.</p>}
        </div>

        <div className="panel">
          <h2>Schedule & notes</h2>
          <div className="form-grid">
            <Field label="Date"><input className="input" type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
            <Field label="Time"><input className="input" type="time" value={edit.time} onChange={(e) => setEdit({ ...edit, time: e.target.value })} /></Field>
            <Field label="Location"><input className="input" value={edit.location} onChange={(e) => setEdit({ ...edit, location: e.target.value })} /></Field>
            <Field label="Price adjustment (₦)" hint="e.g. transport / location costs"><input className="input" type="number" value={edit.adjustments} onChange={(e) => setEdit({ ...edit, adjustments: e.target.value })} /></Field>
          </div>
          <Field label="Internal notes"><textarea className="textarea" value={edit.adminNotes} onChange={(e) => setEdit({ ...edit, adminNotes: e.target.value })} /></Field>
          <button
            className="btn btn-sm"
            style={{ marginTop: 10 }}
            disabled={busy}
            onClick={() => {
              const body = { ...edit, adjustments: Number(edit.adjustments) || 0 };
              if (!body.date) delete body.date;
              if (!body.time) delete body.time;
              run(() => api(`/bookings/${b._id}`, { method: 'PATCH', auth: true, body }), 'Saved');
            }}
          >
            Save changes
          </button>
        </div>

        <div className="panel">
          <h2>History</h2>
          <ul className="timeline">
            {[...b.history].reverse().map((h, i) => (
              <li key={i}><strong style={{ textTransform: 'capitalize' }}>{h.status}</strong> · {dateTime(h.at)} · {h.by}{h.note ? <div className="muted">{h.note}</div> : null}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

export default function AdminBookings() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const status = params.get('status') || '';
  const page = Number(params.get('page')) || 1;
  const { data, loading, reload } = useApi(`/bookings${qs({ status, q: params.get('q'), page })}`, { auth: true });
  const [open, setOpen] = useState(null);

  const update = (patch) => {
    const next = Object.fromEntries(params);
    Object.assign(next, patch);
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    setParams(next);
  };

  return (
    <>
      <div className="admin-head"><h1>Bookings</h1></div>
      <form className="toolbar" onSubmit={(e) => (e.preventDefault(), update({ q, page: '' }))}>
        <input className="input" placeholder="Search name, email, reference…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="select" value={status} onChange={(e) => update({ status: e.target.value, page: '' })}>
          <option value="">All statuses</option>
          {['requested', 'approved', 'confirmed', 'completed', 'cancelled', 'declined'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn btn-sm">Search</button>
      </form>
      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Session date</th><th>Client</th><th>Booking</th><th>Total</th><th>Status</th><th>Payment</th><th>Received</th></tr>
              </thead>
              <tbody>
                {data.items.length === 0 && <tr><td colSpan={7} className="muted">No bookings found.</td></tr>}
                {data.items.map((b) => (
                  <tr key={b._id} className="clickable" onClick={() => setOpen(b._id)}>
                    <td style={{ whiteSpace: 'nowrap' }}>{b.date ? prettyDate(b.date) : '—'}<div className="small muted">{prettyTime(b.time)}</div></td>
                    <td>{b.client.name}<div className="small muted">{b.client.phone}</div></td>
                    <td>{b.title}<div className="small muted">{b.reference}</div></td>
                    <td>{naira(b.pricing?.total)}</td>
                    <td><Pill value={b.status} /></td>
                    <td><Pill value={b.paymentStatus} /></td>
                    <td className="small muted">{dateTime(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.pages > 1 && (
            <div className="btn-row" style={{ marginTop: 14 }}>
              <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</button>
              <span className="small muted" style={{ alignSelf: 'center' }}>Page {page} of {data.pages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>Next</button>
            </div>
          )}
        </>
      )}
      {open && <BookingDrawer id={open} onClose={() => setOpen(null)} onChanged={reload} />}
    </>
  );
}
