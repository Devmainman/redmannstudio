import { useState } from 'react';
import { api, qs } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Field, Pill, Spinner } from '../components/ui.jsx';
import { dateTime, naira } from '../lib/format.js';
import { useToast } from './AdminLayout.jsx';

const STATUSES = ['new', 'reviewing', 'quoted', 'booked', 'closed'];

function EnquiryDrawer({ enquiry, onClose, onChanged }) {
  const toast = useToast();
  const { settings } = useSite();
  const [q, setQ] = useState(enquiry);
  const [notes, setNotes] = useState(enquiry.adminNotes || '');
  const [quote, setQuote] = useState({ amount: enquiry.quote?.amount || '', notes: enquiry.quote?.notes || '' });
  const svc = settings.meta.customServices.find((s) => s.key === q.service)?.label || q.service;
  const [conv, setConv] = useState({ title: svc ? `${svc} · ${q.name}` : q.name, amount: enquiry.quote?.amount || '', date: '', time: '', durationHours: 4, location: q.location || '' });
  const [busy, setBusy] = useState(false);

  const save = async (body, msg) => {
    setBusy(true);
    try {
      const d = await api(`/enquiries/${q._id}`, { method: 'PATCH', auth: true, body });
      setQ(d);
      onChanged();
      toast(msg);
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  const convert = async () => {
    setBusy(true);
    try {
      const b = await api(`/enquiries/${q._id}/convert`, { method: 'POST', auth: true, body: { ...conv, amount: Number(conv.amount) } });
      toast(`Booking ${b.reference} created & payment link emailed`);
      onChanged();
      onClose();
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="drawer-bg" onClick={onClose} />
      <div className="drawer">
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <span className="eyebrow">{q.kind === 'project' ? 'Project enquiry' : 'Contact message'}</span>
        <h2>{q.name}</h2>
        <p><Pill value={q.status} /> <span className="small muted">{dateTime(q.createdAt)}</span></p>
        <div className="panel">
          <dl className="kv">
            {svc && <><dt>Service</dt><dd>{svc}</dd></>}
            <dt>Email</dt><dd><a className="link" href={`mailto:${q.email}`}>{q.email}</a></dd>
            {q.phone && <><dt>Phone</dt><dd><a className="link" href={`https://wa.me/${q.phone.replace(/\D/g, '').replace(/^0/, '234')}`} target="_blank" rel="noreferrer">{q.phone}</a></dd></>}
            {q.eventDate && <><dt>Date</dt><dd>{q.eventDate}</dd></>}
            {q.location && <><dt>Location</dt><dd>{q.location}</dd></>}
            {q.budget && <><dt>Budget</dt><dd>{q.budget}</dd></>}
            {q.scope && <><dt>Scope</dt><dd>{q.scope}</dd></>}
            {q.message && <><dt>Message</dt><dd>{q.message}</dd></>}
          </dl>
        </div>
        <div className="panel">
          <h2>Status</h2>
          <div className="btn-row">
            {STATUSES.map((s) => (
              <button key={s} className={`btn btn-sm ${q.status === s ? '' : 'btn-ghost'}`} disabled={busy} onClick={() => save({ status: s }, 'Status updated')}>{s}</button>
            ))}
          </div>
          <Field label="Internal notes" className="" ><textarea className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
          <button className="btn btn-sm" style={{ marginTop: 10 }} disabled={busy} onClick={() => save({ adminNotes: notes }, 'Notes saved')}>Save notes</button>
        </div>
        {q.kind === 'project' && (
          <>
            <div className="panel">
              <h2>Quotation</h2>
              <p className="small muted">Record the quote you've sent (by email/WhatsApp) so the team can track it.</p>
              <div className="form-grid">
                <Field label="Amount (₦)"><input className="input" type="number" value={quote.amount} onChange={(e) => setQuote({ ...quote, amount: e.target.value })} /></Field>
                <Field label="Notes"><input className="input" value={quote.notes} onChange={(e) => setQuote({ ...quote, notes: e.target.value })} /></Field>
              </div>
              <button className="btn btn-sm" style={{ marginTop: 10 }} disabled={busy || !quote.amount} onClick={() => save({ quote: { amount: Number(quote.amount), notes: quote.notes } }, 'Quote recorded')}>Save quote</button>
              {q.quote?.amount ? <p className="small" style={{ marginTop: 10 }}>Current quote: <strong>{naira(q.quote.amount)}</strong></p> : null}
            </div>
            {!q.booking && (
              <div className="panel">
                <h2>Client accepted? Create booking</h2>
                <p className="small muted">Creates an approved booking and emails the client a secure link to pay the {settings.pricing?.depositPercent ?? 70}% deposit.</p>
                <Field label="Booking title"><input className="input" value={conv.title} onChange={(e) => setConv({ ...conv, title: e.target.value })} /></Field>
                <div className="form-grid" style={{ marginTop: 12 }}>
                  <Field label="Agreed total (₦)"><input className="input" type="number" value={conv.amount} onChange={(e) => setConv({ ...conv, amount: e.target.value })} /></Field>
                  <Field label="Hours"><input className="input" type="number" value={conv.durationHours} onChange={(e) => setConv({ ...conv, durationHours: e.target.value })} /></Field>
                  <Field label="Date"><input className="input" type="date" value={conv.date} onChange={(e) => setConv({ ...conv, date: e.target.value })} /></Field>
                  <Field label="Start time"><input className="input" type="time" value={conv.time} onChange={(e) => setConv({ ...conv, time: e.target.value })} /></Field>
                </div>
                <Field label="Location"><input className="input" value={conv.location} onChange={(e) => setConv({ ...conv, location: e.target.value })} /></Field>
                <button className="btn btn-sm" style={{ marginTop: 12 }} disabled={busy || !conv.amount} onClick={convert}>Create booking & send payment link</button>
              </div>
            )}
          </>
        )}
        <button
          className="btn btn-ghost btn-sm"
          onClick={async () => {
            if (!confirm('Delete this enquiry permanently?')) return;
            await api(`/enquiries/${q._id}`, { method: 'DELETE', auth: true });
            onChanged();
            onClose();
          }}
        >
          Delete enquiry
        </button>
      </div>
    </>
  );
}

export default function AdminEnquiries() {
  const [filter, setFilter] = useState({ status: '', kind: '' });
  const { data, loading, reload } = useApi(`/enquiries${qs(filter)}`, { auth: true });
  const { settings } = useSite();
  const [open, setOpen] = useState(null);

  return (
    <>
      <div className="admin-head"><h1>Enquiries</h1></div>
      <div className="toolbar">
        <select className="select" value={filter.kind} onChange={(e) => setFilter({ ...filter, kind: e.target.value })}>
          <option value="">All types</option>
          <option value="project">Project enquiries</option>
          <option value="contact">Contact messages</option>
        </select>
        <select className="select" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {loading ? (
        <Spinner />
      ) : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Received</th><th>Name</th><th>Service</th><th>Date</th><th>Quote</th><th>Status</th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={6} className="muted">No enquiries yet.</td></tr>}
              {data.map((q) => (
                <tr key={q._id} className="clickable" onClick={() => setOpen(q)}>
                  <td className="small">{dateTime(q.createdAt)}</td>
                  <td>{q.name}<div className="small muted">{q.email}</div></td>
                  <td>{q.kind === 'contact' ? <span className="muted">Message</span> : settings.meta.customServices.find((s) => s.key === q.service)?.label || q.service}</td>
                  <td className="small">{q.eventDate || '—'}</td>
                  <td>{q.quote?.amount ? naira(q.quote.amount) : '—'}</td>
                  <td><Pill value={q.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && <EnquiryDrawer enquiry={open} onClose={() => setOpen(null)} onChanged={reload} />}
    </>
  );
}
