import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Field, Spinner } from '../components/ui.jsx';
import { naira } from '../lib/format.js';
import { useToast } from './AdminLayout.jsx';
import { SingleImage } from './ImageUploader.jsx';

/* ---------------- Packages ---------------- */
export function AdminPackages() {
  const { data, loading, reload } = useApi('/packages?all=1', { auth: true });
  const { settings } = useSite();
  const toast = useToast();
  const [rows, setRows] = useState({});
  useEffect(() => data && setRows(Object.fromEntries(data.map((p) => [p._id, p]))), [data]);
  const set = (id, k, v) => setRows((r) => ({ ...r, [id]: { ...r[id], [k]: v } }));

  const save = async (id) => {
    const { name, looks, durationHours, editedImages, studioPrice, outdoorPrice, active } = rows[id];
    try {
      await api(`/packages/${id}`, { method: 'PUT', auth: true, body: { name, looks, durationHours, editedImages, studioPrice, outdoorPrice, active } });
      toast('Package saved');
      reload();
    } catch (e) {
      toast(e.message, true);
    }
  };

  if (loading) return <Spinner />;
  return (
    <>
      <div className="admin-head"><h1>Packages & pricing</h1></div>
      {settings.meta.packageCategories.map((c) => (
        <div className="panel" key={c.key}>
          <h2>{c.label}</h2>
          <div className="tbl-wrap" style={{ border: 0 }}>
            <table className="tbl">
              <thead><tr><th>Name</th><th>Looks</th><th>Hours</th><th>Edits</th><th>Studio ₦</th><th>Outdoor ₦</th><th>Active</th><th></th></tr></thead>
              <tbody>
                {Object.values(rows).filter((p) => p.category === c.key).sort((a, b) => a.order - b.order).map((p) => (
                  <tr key={p._id}>
                    <td><input className="inline-input" value={p.name} onChange={(e) => set(p._id, 'name', e.target.value)} /></td>
                    {['looks', 'durationHours', 'editedImages'].map((k) => (
                      <td key={k}><input className="inline-input" style={{ width: 60 }} type="number" value={p[k]} onChange={(e) => set(p._id, k, Number(e.target.value))} /></td>
                    ))}
                    {['studioPrice', 'outdoorPrice'].map((k) => (
                      <td key={k}><input className="inline-input" type="number" step="5000" value={p[k]} onChange={(e) => set(p._id, k, Number(e.target.value))} /><div className="small muted">{naira(p[k])}</div></td>
                    ))}
                    <td><input type="checkbox" checked={p.active} onChange={(e) => set(p._id, 'active', e.target.checked)} /></td>
                    <td><button className="btn btn-sm" onClick={() => save(p._id)}>Save</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <p className="small muted">Deposit %, extra-image price and booking notes are edited under Site settings.</p>
    </>
  );
}

/* ---------------- Services ---------------- */
function ServiceForm({ svc, onSaved }) {
  const toast = useToast();
  const [s, setS] = useState({ ...svc, highlightsText: (svc.highlights || []).join('\n') });
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const save = async () => {
    const body = {
      title: s.title, tagline: s.tagline, description: s.description, image: s.image || null,
      highlights: s.highlightsText.split('\n').map((x) => x.trim()).filter(Boolean),
      bookingType: s.bookingType, packageCategory: s.packageCategory || undefined,
      startingFrom: s.startingFrom ? Number(s.startingFrom) : null, order: Number(s.order) || 0, published: s.published,
    };
    try {
      await api(`/services/${s._id}`, { method: 'PUT', auth: true, body });
      toast('Service saved');
      onSaved();
    } catch (e) {
      toast(e.message, true);
    }
  };
  return (
    <div className="panel">
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24 }}>
        <SingleImage value={s.image} onChange={(img) => set('image', { ...img, alt: s.title })} />
        <div className="form">
          <div className="form-grid">
            <Field label="Title"><input className="input" value={s.title} onChange={(e) => set('title', e.target.value)} /></Field>
            <Field label="Tagline"><input className="input" value={s.tagline || ''} onChange={(e) => set('tagline', e.target.value)} /></Field>
          </div>
          <Field label="Description"><textarea className="textarea" value={s.description || ''} onChange={(e) => set('description', e.target.value)} /></Field>
          <div className="form-grid">
            <Field label="Highlights (one per line)"><textarea className="textarea" style={{ minHeight: 100 }} value={s.highlightsText} onChange={(e) => set('highlightsText', e.target.value)} /></Field>
            <div className="form">
              <Field label="Booking type">
                <select className="select" value={s.bookingType} onChange={(e) => set('bookingType', e.target.value)}>
                  <option value="standard">Standard packages</option>
                  <option value="custom">Custom quotation</option>
                  <option value="both">Both</option>
                </select>
              </Field>
              <Field label="Starting from (₦)"><input className="input" type="number" value={s.startingFrom || ''} onChange={(e) => set('startingFrom', e.target.value)} /></Field>
            </div>
          </div>
          <div className="btn-row">
            <label className="switch"><input type="checkbox" checked={s.published} onChange={(e) => set('published', e.target.checked)} /> Published</label>
            <label className="switch">Order <input className="inline-input" type="number" value={s.order} onChange={(e) => set('order', e.target.value)} /></label>
            <button className="btn btn-sm" onClick={save}>Save service</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminServices() {
  const { data, loading, reload } = useApi('/services?all=1', { auth: true });
  if (loading) return <Spinner />;
  return (
    <>
      <div className="admin-head"><h1>Services</h1></div>
      {data.map((s) => <ServiceForm key={s._id + s.updatedAt} svc={s} onSaved={reload} />)}
    </>
  );
}

/* ---------------- Testimonials ---------------- */
export function AdminTestimonials() {
  const { data, loading, reload } = useApi('/testimonials?all=1', { auth: true });
  const toast = useToast();
  const [draft, setDraft] = useState({ name: '', context: '', quote: '', published: true });

  const call = async (fn, msg) => {
    try {
      await fn();
      toast(msg);
      reload();
    } catch (e) {
      toast(e.message, true);
    }
  };

  if (loading) return <Spinner />;
  return (
    <>
      <div className="admin-head"><h1>Testimonials</h1></div>
      <div className="panel">
        <h2>Add testimonial</h2>
        <div className="form-grid">
          <Field label="Client name"><input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
          <Field label="Context" hint="e.g. Pre-wedding session, 2026"><input className="input" value={draft.context} onChange={(e) => setDraft({ ...draft, context: e.target.value })} /></Field>
        </div>
        <Field label="Quote"><textarea className="textarea" value={draft.quote} onChange={(e) => setDraft({ ...draft, quote: e.target.value })} /></Field>
        <button className="btn btn-sm" style={{ marginTop: 10 }} disabled={!draft.name || draft.quote.length < 5}
          onClick={() => call(() => api('/testimonials', { method: 'POST', auth: true, body: draft }), 'Testimonial added').then(() => setDraft({ name: '', context: '', quote: '', published: true }))}>
          Add
        </button>
      </div>
      {data.map((t) => (
        <div className="panel" key={t._id}>
          <p className="serif" style={{ fontSize: 22, fontStyle: 'italic' }}>“{t.quote}”</p>
          <p className="small">{t.name}{t.context ? ` · ${t.context}` : ''}</p>
          <div className="btn-row">
            <label className="switch"><input type="checkbox" checked={t.published} onChange={() => call(() => api(`/testimonials/${t._id}`, { method: 'PUT', auth: true, body: { published: !t.published } }), 'Updated')} /> Published</label>
            <button className="btn btn-ghost btn-sm" onClick={() => confirm('Delete this testimonial?') && call(() => api(`/testimonials/${t._id}`, { method: 'DELETE', auth: true }), 'Deleted')}>Delete</button>
          </div>
        </div>
      ))}
    </>
  );
}

/* ---------------- Site settings ---------------- */
export function AdminSettings() {
  const { settings, reload } = useSite();
  const toast = useToast();
  const [s, setS] = useState(null);
  useEffect(() => {
    const { meta, ...rest } = settings;
    setS(JSON.parse(JSON.stringify(rest)));
  }, [settings]);
  if (!s?.hero) return <Spinner />;

  const set = (path, value) =>
    setS((x) => {
      const copy = JSON.parse(JSON.stringify(x));
      const keys = path.split('.');
      let o = copy;
      keys.slice(0, -1).forEach((k) => (o = o[k] ??= {}));
      o[keys.at(-1)] = value;
      return copy;
    });
  const save = async () => {
    try {
      await api('/settings', { method: 'PUT', auth: true, body: s });
      await reload();
      toast('Settings saved');
    } catch (e) {
      toast(e.message, true);
    }
  };
  const input = (label, path, props = {}) => {
    const val = path.split('.').reduce((o, k) => o?.[k], s) ?? '';
    return (
      <Field label={label}>
        {props.textarea ? (
          <textarea className="textarea" value={val} onChange={(e) => set(path, e.target.value)} />
        ) : (
          <input className="input" type={props.type || 'text'} value={val} onChange={(e) => set(path, props.type === 'number' ? Number(e.target.value) : e.target.value)} />
        )}
      </Field>
    );
  };

  return (
    <>
      <div className="admin-head">
        <h1>Site settings</h1>
        <button className="btn btn-sm" onClick={save}>Save all settings</button>
      </div>
      <div className="panel">
        <h2>Homepage hero</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24 }}>
          <SingleImage value={s.hero.image} onChange={(img) => set('hero.image', { ...img, alt: 'REDmann Studios' })} />
          <div className="form">
            {input('Eyebrow', 'hero.eyebrow')}
            <div className="form-grid">{input('Title', 'hero.title')}{input('Subtitle (italic)', 'hero.subtitle')}</div>
            {input('Hero video URL (optional .mp4)', 'hero.video')}
          </div>
        </div>
      </div>
      <div className="panel">
        <h2>Brand copy</h2>
        <div className="form">
          {input('Homepage introduction', 'intro', { textarea: true })}
          {input('Philosophy title', 'philosophy.title')}
          {input('Philosophy text', 'philosophy.body', { textarea: true })}
          {input('About · our story', 'about.story', { textarea: true })}
          {input('About · our approach', 'about.approach', { textarea: true })}
        </div>
      </div>
      <div className="panel">
        <h2>Contact details</h2>
        <div className="form-grid">
          {input('Email', 'contact.email')}
          {input('Phone (display)', 'contact.phone')}
          {input('WhatsApp number (international, no +)', 'contact.whatsapp')}
          {input('Instagram handle', 'contact.instagram')}
          {input('Location', 'contact.location')}
        </div>
      </div>
      <div className="panel">
        <h2>Pricing rules & booking</h2>
        <div className="form-grid">
          {input('Deposit %', 'pricing.depositPercent', { type: 'number' })}
          {input('Extra edited image (₦)', 'pricing.extraImagePrice', { type: 'number' })}
          {input('Minimum notice (days)', 'booking.minNoticeDays', { type: 'number' })}
        </div>
        <Field label="Booking notes (one per line)">
          <textarea className="textarea" value={(s.pricing.notes || []).join('\n')} onChange={(e) => set('pricing.notes', e.target.value.split('\n'))} />
        </Field>
        <div className="form-grid" style={{ marginTop: 12 }}>
          <Field label="Session start times (comma separated, 24h)">
            <input className="input" value={(s.booking.timeSlots || []).join(', ')} onChange={(e) => set('booking.timeSlots', e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />
          </Field>
          <Field label="Blocked dates (YYYY-MM-DD, comma separated)" hint="Holidays, travel, studio closed">
            <input className="input" value={(s.booking.blockedDates || []).join(', ')} onChange={(e) => set('booking.blockedDates', e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />
          </Field>
        </div>
      </div>
      <div className="panel">
        <h2>Search engines</h2>
        <div className="form">{input('Default page title', 'seo.title')}{input('Default description', 'seo.description', { textarea: true })}</div>
      </div>
      <button className="btn" onClick={save}>Save all settings</button>
    </>
  );
}
