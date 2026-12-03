import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApi, useMeta } from '../lib/hooks.js';
import { useSite, whatsappLink } from '../lib/SiteContext.jsx';
import { api, qs } from '../lib/api.js';
import { Field, Spinner, useSpamFields } from '../components/ui.jsx';
import { PageHero, TitleReveal } from '../components/motion.jsx';
import { addDays, lagosToday, naira, prettyDate, prettyTime } from '../lib/format.js';

const CAT_COPY = {
  portrait: 'Individual portraits, birthdays, graduations and personal milestones.',
  family: 'Sessions for families. Family photography attracts an additional ₦100,000 per look.',
  prewedding: 'Celebrate your engagement. Pre-wedding photography attracts an additional ₦50,000 per look.',
};

function PackageCards({ packages, category, onChoose }) {
  const [setting, setSetting] = useState('studio');
  const list = packages.filter((p) => p.category === category);
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginTop: 24 }}>
        <p className="muted" style={{ margin: 0 }}>{CAT_COPY[category]}</p>
        <div className="toggle" role="group" aria-label="Studio or outdoor">
          {['studio', 'outdoor'].map((s) => (
            <button key={s} className={setting === s ? 'active' : ''} onClick={() => setSetting(s)}>
              {s === 'studio' ? 'Studio' : 'Outdoor'}
            </button>
          ))}
        </div>
      </div>
      <div className="packages">
        {list.map((p, i) => (
          <div key={p._id} className={`pkg ${p.tier === 'signature' ? 'highlight' : ''}`}>
            <div className="pkg-top">
              <div className="pkg-tier">
                <span>No. {String(i + 1).padStart(2, '0')}</span>
                {p.tier === 'signature' && <span className="pkg-tag">Most loved</span>}
              </div>
              <div className="pkg-name">{p.name}</div>
              <div className="pkg-price">
                {naira(setting === 'studio' ? p.studioPrice : p.outdoorPrice)}
                <small>{setting === 'studio' ? 'studio' : 'outdoor'}</small>
              </div>
              <div className="small muted">{setting === 'studio' ? 'At the REDmann studio' : 'Location & transport costs separate'}</div>
            </div>
            <div className="pkg-bottom">
              <ul className="pkg-list">
                <li><span>Looks</span><span>{p.looks}</span></li>
                <li><span>Session</span><span>{p.durationHours} hour{p.durationHours > 1 ? 's' : ''}</span></li>
                <li><span>Edited images</span><span>{p.editedImages}</span></li>
                <li><span>{setting === 'studio' ? 'Outdoor' : 'Studio'} price</span><span>{naira(setting === 'studio' ? p.outdoorPrice : p.studioPrice)}</span></li>
              </ul>
              <button className="btn" onClick={() => onChoose(p, setting)}>Choose {p.name}</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

const STEPS = ['Session', 'Date & time', 'Your details', 'Review'];

function BookingWizard({ packages, initial }) {
  const { settings } = useSite();
  const spam = useSpamFields();
  const extraPrice = settings.pricing?.extraImagePrice ?? 10000;
  const depositPct = settings.pricing?.depositPercent ?? 70;
  const minDate = addDays(lagosToday(), settings.booking?.minNoticeDays ?? 2);

  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    category: initial.category || 'portrait',
    packageId: initial.packageId || '',
    setting: initial.setting || 'studio',
    date: '',
    time: '',
    extraImages: 0,
    name: '',
    email: '',
    phone: '',
    location: '',
    requirements: '',
    consent: false,
  });
  const [slots, setSlots] = useState(null);
  const [submit, setSubmit] = useState({ sending: false, error: null, fields: {}, result: null });
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    setF((x) => ({ ...x, category: initial.category || x.category, packageId: initial.packageId || x.packageId, setting: initial.setting || x.setting }));
    if (initial.packageId) setStep(1);
  }, [initial]);

  const pkg = packages.find((p) => p._id === f.packageId);
  const catPackages = packages.filter((p) => p.category === f.category);

  useEffect(() => {
    if (!f.date || !pkg) return setSlots(null);
    let alive = true;
    setSlots('loading');
    api(`/bookings/availability${qs({ date: f.date, duration: pkg.durationHours })}`)
      .then((d) => alive && setSlots(d.slots))
      .catch(() => alive && setSlots([]));
    return () => {
      alive = false;
    };
  }, [f.date, pkg]);

  const price = useMemo(() => {
    if (!pkg) return null;
    const base = f.setting === 'outdoor' ? pkg.outdoorPrice : pkg.studioPrice;
    const extras = (Number(f.extraImages) || 0) * extraPrice;
    const total = base + extras;
    const deposit = Math.round((total * depositPct) / 100);
    return { base, extras, total, deposit, balance: total - deposit };
  }, [pkg, f.setting, f.extraImages, extraPrice, depositPct]);

  const canNext = [
    Boolean(pkg && f.setting),
    Boolean(f.date && f.time),
    f.name.trim().length > 1 && /\S+@\S+\.\S+/.test(f.email) && f.phone.trim().length >= 7,
    f.consent,
  ][step];

  const send = async () => {
    setSubmit({ sending: true, error: null, fields: {}, result: null });
    try {
      const result = await api('/bookings', {
        method: 'POST',
        body: { ...f, extraImages: Number(f.extraImages) || 0, ...spam.values },
      });
      setSubmit({ sending: false, error: null, fields: {}, result });
    } catch (err) {
      setSubmit({ sending: false, error: err.message, fields: err.fields, result: null });
      if (err.status === 409) {
        set('time', '');
        setStep(1);
      }
    }
  };

  if (submit.result) {
    const r = submit.result;
    return (
      <div className="wizard">
        <div className="wizard-body center" style={{ maxWidth: 620, margin: '0 auto' }}>
          <span className="eyebrow">Request received</span>
          <h3 className="h1" style={{ fontSize: 44 }}>Thank you, {f.name.split(' ')[0]}.</h3>
          <p className="lead" style={{ marginTop: 16 }}>
            Your booking reference is <strong style={{ color: 'var(--oxblood)' }}>{r.reference}</strong>.
          </p>
          <p>
            We're checking availability for <strong>{prettyDate(r.date)}</strong> at <strong>{prettyTime(r.time)}</strong>. Once approved, you'll receive an
            email with a secure link to pay your {depositPct}% deposit ({naira(r.pricing.deposit)}). Your date is confirmed once the deposit is received.
          </p>
          <div className="btn-row" style={{ justifyContent: 'center', marginTop: 24 }}>
            <a className="btn" href={whatsappLink(settings.contact, `Hello REDmann, I just submitted booking ${r.reference}.`)} target="_blank" rel="noreferrer">
              Message us on WhatsApp
            </a>
            <Link className="btn btn-ghost" to="/portfolio">Browse the portfolio</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wizard">
      <div className="wizard-steps">
        {STEPS.map((s, i) => (
          <div key={s} className={i === step ? 'active' : i < step ? 'done' : ''}>
            {i + 1}. {s}
          </div>
        ))}
      </div>
      <div className="wizard-body">
        <div className="wizard-layout">
          <div>
            {spam.fields}
            {step === 0 && (
              <div className="form">
                <Field label="Type of session">
                  <div className="choice-grid">
                    {settings.meta.packageCategories.map((c) => (
                      <button type="button" key={c.key} className={`choice ${f.category === c.key ? 'active' : ''}`} onClick={() => setF((x) => ({ ...x, category: c.key, packageId: '' }))}>
                        <strong>{c.label.replace(' Photography', '')}</strong>
                        <span>From {naira(Math.min(...packages.filter((p) => p.category === c.key).map((p) => p.studioPrice)))}</span>
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Package">
                  <div className="choice-grid">
                    {catPackages.map((p) => (
                      <button type="button" key={p._id} className={`choice ${f.packageId === p._id ? 'active' : ''}`} onClick={() => set('packageId', p._id)}>
                        <strong>{p.name}</strong>
                        <span>
                          {p.looks} look{p.looks > 1 ? 's' : ''} · {p.durationHours}h · {p.editedImages} edits
                        </span>
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Studio or outdoor">
                  <div className="choice-grid">
                    {['studio', 'outdoor'].map((s) => (
                      <button type="button" key={s} className={`choice ${f.setting === s ? 'active' : ''}`} onClick={() => set('setting', s)}>
                        <strong>{s === 'studio' ? 'Studio' : 'Outdoor'}</strong>
                        <span>{pkg ? naira(s === 'studio' ? pkg.studioPrice : pkg.outdoorPrice) : s === 'studio' ? 'At REDmann studio' : 'Location of your choice'}</span>
                      </button>
                    ))}
                  </div>
                </Field>
                <p className="small muted" style={{ margin: 0 }}>
                  Combining family and pre-wedding? That needs an individual quotation — <a className="link" href="#enquire">send an enquiry</a>.
                </p>
              </div>
            )}

            {step === 1 && (
              <div className="form">
                <Field label="Preferred date" hint={`Earliest available: ${prettyDate(minDate)}`}>
                  <input className="input" type="date" min={minDate} value={f.date} onChange={(e) => setF((x) => ({ ...x, date: e.target.value, time: '' }))} />
                </Field>
                {f.date && (
                  <Field label="Preferred start time" hint="Greyed-out times are already held.">
                    {slots === 'loading' ? (
                      <div className="spinner" />
                    ) : slots?.length && slots.some((s) => s.available) ? (
                      <div className="slots">
                        {slots.map((s) => (
                          <button type="button" key={s.time} className={`slot ${f.time === s.time ? 'active' : ''}`} disabled={!s.available} onClick={() => set('time', s.time)}>
                            {prettyTime(s.time)}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="alert alert-info">No times are available on this date. Please choose another day.</div>
                    )}
                  </Field>
                )}
                {submit.error && step === 1 && <div className="alert alert-error">{submit.error}</div>}
              </div>
            )}

            {step === 2 && (
              <div className="form">
                <div className="form-grid">
                  <Field label="Full name" error={submit.fields?.name}>
                    <input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
                  </Field>
                  <Field label="Phone / WhatsApp" error={submit.fields?.phone}>
                    <input className="input" value={f.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" inputMode="tel" />
                  </Field>
                </div>
                <Field label="Email" error={submit.fields?.email}>
                  <input className="input" type="email" value={f.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
                </Field>
                {f.setting === 'outdoor' && (
                  <Field label="Preferred location" hint="Location, transport and permit costs are charged separately.">
                    <input className="input" value={f.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Lekki Conservation Centre" />
                  </Field>
                )}
                <Field label="Additional edited images" hint={`${naira(extraPrice)} per extra image, on top of the ${pkg?.editedImages ?? ''} included.`}>
                  <input className="input" type="number" min="0" max="200" value={f.extraImages} onChange={(e) => set('extraImages', e.target.value)} />
                </Field>
                <Field label="Session requirements" hint="Number of people, outfits, theme, special occasion, anything we should know.">
                  <textarea className="textarea" value={f.requirements} onChange={(e) => set('requirements', e.target.value)} />
                </Field>
              </div>
            )}

            {step === 3 && (
              <div className="form">
                <h3 className="h3">Please review your request</h3>
                <table className="price-table">
                  <tbody>
                    <tr><th>Session</th><td>{settings.meta.packageCategories.find((c) => c.key === f.category)?.label} · {pkg?.name} · {f.setting}</td></tr>
                    <tr><th>Date</th><td>{prettyDate(f.date)} at {prettyTime(f.time)}</td></tr>
                    <tr><th>Name</th><td>{f.name}</td></tr>
                    <tr><th>Contact</th><td>{f.email} · {f.phone}</td></tr>
                    {f.location && <tr><th>Location</th><td>{f.location}</td></tr>}
                    {f.requirements && <tr><th>Notes</th><td style={{ whiteSpace: 'pre-wrap' }}>{f.requirements}</td></tr>}
                  </tbody>
                </table>
                <ul className="notes">
                  {(settings.pricing?.notes || []).map((n) => <li key={n}>{n}</li>)}
                </ul>
                <label className="check">
                  <input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} />
                  <span>I understand my booking is confirmed only after availability is approved and the {depositPct}% deposit is paid, and I agree to REDmann using my details to manage this booking.</span>
                </label>
                {submit.error && <div className="alert alert-error">{submit.error}</div>}
              </div>
            )}

            <div className="wizard-nav">
              {step > 0 ? <button type="button" className="btn btn-ghost no-arrow" onClick={() => setStep(step - 1)}>Back</button> : <span />}
              {step < 3 ? (
                <button type="button" className="btn" disabled={!canNext} onClick={() => setStep(step + 1)}>Continue</button>
              ) : (
                <button type="button" className="btn" disabled={!canNext || submit.sending} onClick={send}>
                  {submit.sending ? 'Sending…' : 'Submit booking request'}
                </button>
              )}
            </div>
          </div>

          <aside className="summary" aria-live="polite">
            <h4>Summary</h4>
            {pkg ? (
              <>
                <div className="summary-row"><span>{pkg.name} · {f.setting}</span><span>{naira(price.base)}</span></div>
                <div className="summary-row muted"><span>{pkg.looks} look{pkg.looks > 1 ? 's' : ''} · {pkg.durationHours}h</span><span>{pkg.editedImages} edits</span></div>
                {price.extras > 0 && <div className="summary-row"><span>{f.extraImages} extra edits</span><span>{naira(price.extras)}</span></div>}
                {f.date && <div className="summary-row"><span>Date</span><span>{prettyDate(f.date)}{f.time ? `, ${prettyTime(f.time)}` : ''}</span></div>}
                <div className="summary-row total"><span>Total</span><span>{naira(price.total)}</span></div>
                <div className="summary-row deposit"><span>Deposit ({depositPct}%)</span><span>{naira(price.deposit)}</span></div>
                <div className="summary-row muted"><span>Balance</span><span>{naira(price.balance)}</span></div>
                {f.setting === 'outdoor' && <p className="small muted" style={{ marginTop: 12, marginBottom: 0 }}>Location & transport costs are additional.</p>}
              </>
            ) : (
              <p className="small muted">Choose a package to see your price.</p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

function EnquiryForm({ initialService }) {
  const { settings } = useSite();
  const spam = useSpamFields();
  const services = settings.meta.customServices;
  const [f, setF] = useState({ service: initialService || '', name: '', email: '', phone: '', eventDate: '', location: '', scope: '', budget: '', message: '' });
  const [st, setSt] = useState({ sending: false, error: null, fields: {}, done: false });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  useEffect(() => {
    if (initialService) setF((x) => ({ ...x, service: initialService }));
  }, [initialService]);

  const send = async (e) => {
    e.preventDefault();
    setSt({ sending: true, error: null, fields: {}, done: false });
    try {
      await api('/enquiries', { method: 'POST', body: { ...f, kind: 'project', ...spam.values } });
      setSt({ sending: false, error: null, fields: {}, done: true });
    } catch (err) {
      setSt({ sending: false, error: err.message, fields: err.fields, done: false });
    }
  };

  if (st.done)
    return (
      <div className="alert alert-success">
        Thank you — your enquiry is with us. We'll review your project and send a tailored quotation, usually within two working days.
      </div>
    );

  return (
    <form className="form wizard" style={{ padding: 'clamp(22px,4vw,40px)' }} onSubmit={send} noValidate>
      {spam.fields}
      <Field label="Service" error={st.fields?.service}>
        <select className="select" value={f.service} onChange={set('service')} required>
          <option value="">Choose a service…</option>
          {services.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </Field>
      <div className="form-grid">
        <Field label="Full name" error={st.fields?.name}><input className="input" value={f.name} onChange={set('name')} autoComplete="name" /></Field>
        <Field label="Phone / WhatsApp" error={st.fields?.phone}><input className="input" value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" /></Field>
        <Field label="Email" error={st.fields?.email}><input className="input" type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label="Date(s)" hint="Exact or approximate"><input className="input" value={f.eventDate} onChange={set('eventDate')} placeholder="e.g. 14 March 2027" /></Field>
        <Field label="Location"><input className="input" value={f.location} onChange={set('location')} placeholder="Venue / city" /></Field>
        <Field label="Budget range (optional)"><input className="input" value={f.budget} onChange={set('budget')} placeholder="e.g. ₦1.5m – ₦2m" /></Field>
      </div>
      <Field label="Project scope" hint="Coverage hours, guest count, deliverables (photos, film, album), team size…">
        <textarea className="textarea" value={f.scope} onChange={set('scope')} />
      </Field>
      <Field label="Anything else?"><textarea className="textarea" style={{ minHeight: 90 }} value={f.message} onChange={set('message')} /></Field>
      {st.error && <div className="alert alert-error">{st.error}</div>}
      <div><button className="btn" disabled={st.sending}>{st.sending ? 'Sending…' : 'Send enquiry'}</button></div>
    </form>
  );
}

export default function Bookings() {
  const { settings } = useSite();
  const [params] = useSearchParams();
  const { data: packages, loading } = useApi('/packages');
  const [tab, setTab] = useState(params.get('category') || 'portrait');
  const [initial, setInitial] = useState({ category: params.get('category') || undefined });
  useMeta('Packages & Booking', 'Portrait, family and pre-wedding photography packages and prices. Book online or request a custom quote.');

  useEffect(() => {
    const c = params.get('category');
    if (c) {
      setTab(c);
      setInitial({ category: c });
    }
  }, [params]);

  const choose = (p, setting) => {
    setInitial({ category: p.category, packageId: p._id, setting });
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <PageHero index="05" label="Packages & Booking" title="Clear pricing. Careful service." accent={2} lead="Portrait, family and pre-wedding sessions can be booked online. Weddings, events, fashion, commercial and film projects receive a tailored quotation." />

      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="tabs" role="tablist">
            {settings.meta.packageCategories.map((c) => (
              <button key={c.key} role="tab" aria-selected={tab === c.key} className={tab === c.key ? 'active' : ''} onClick={() => setTab(c.key)}>
                {c.label.replace(' Photography', '')}
              </button>
            ))}
          </div>
          {loading ? <Spinner /> : <PackageCards packages={packages || []} category={tab} onChoose={choose} />}
        </div>
      </section>

      <section className="section-sm">
        <div className="container split" style={{ alignItems: 'start' }}>
          <div>
            <span className="eyebrow">Good to know</span>
            <h2 className="h2">Booking & payment</h2>
          </div>
          <ul className="notes">
            {(settings.pricing?.notes || []).map((n) => <li key={n}>{n}</li>)}
            <li>Clients select their preferred images for professional editing after the session.</li>
          </ul>
        </div>
      </section>

      <section className="section-sm" id="book" style={{ scrollMarginTop: 90 }}>
        <div className="container">
          <span className="eyebrow">Standard booking</span>
          <h2 className="h2" style={{ marginBottom: 32 }}>Book a portrait, family or pre-wedding session</h2>
          {packages ? <BookingWizard packages={packages} initial={initial} /> : <Spinner />}
        </div>
      </section>

      <section className="section" id="enquire" style={{ scrollMarginTop: 90 }}>
        <div className="container split split-wide" style={{ alignItems: 'start' }}>
          <div>
            <span className="eyebrow">Custom projects</span>
            <h2 className="h2">Weddings, events, fashion, commercial & film</h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Tell us about your project. We'll review the scope and send a tailored quotation. Once accepted, you'll receive a secure link to pay your
              deposit.
            </p>
            <p className="small muted">
              Prefer to talk? <a className="link" href={whatsappLink(settings.contact)} target="_blank" rel="noreferrer">WhatsApp us</a>
            </p>
          </div>
          <EnquiryForm initialService={params.get('service') || ''} />
        </div>
      </section>
    </>
  );
}
