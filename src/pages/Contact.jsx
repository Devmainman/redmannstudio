import { useState } from 'react';
import { useMeta } from '../lib/hooks.js';
import { useSite, whatsappLink } from '../lib/SiteContext.jsx';
import { api } from '../lib/api.js';
import { Field, useSpamFields } from '../components/ui.jsx';
import { TitleReveal } from '../components/motion.jsx';

export default function Contact() {
  const { settings } = useSite();
  const c = settings.contact;
  useMeta('Contact', 'Contact REDmann Studios in Lagos — email, WhatsApp, Instagram or send us a message.');
  const spam = useSpamFields();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [state, setState] = useState({ sending: false, error: null, fields: {}, done: false });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setState({ sending: true, error: null, fields: {}, done: false });
    try {
      await api('/enquiries', { method: 'POST', body: { ...form, kind: 'contact', ...spam.values } });
      setState({ sending: false, error: null, fields: {}, done: true });
    } catch (err) {
      setState({ sending: false, error: err.message, fields: err.fields, done: false });
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Contact</span>
          <TitleReveal className="h1" text="Let's talk about your story." italicLast />
          <p className="lead">Send us a message, WhatsApp us, or say hello on Instagram. We usually reply within one working day.</p>
        </div>
      </section>
      <section className="section-sm" style={{ paddingTop: 0, paddingBottom: 'clamp(72px,10vw,140px)' }}>
        <div className="container split" style={{ alignItems: 'start' }}>
          <div className="contact-list">
            <div>
              <div className="k">Email</div>
              <a className="v" href={`mailto:${c.email}`}>{c.email}</a>
            </div>
            <div>
              <div className="k">WhatsApp / Phone</div>
              <a className="v" href={whatsappLink(c)} target="_blank" rel="noreferrer">{c.phone}</a>
            </div>
            <div>
              <div className="k">Instagram</div>
              <a className="v" href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noreferrer">@{c.instagram}</a>
            </div>
            <div>
              <div className="k">Studio</div>
              <div className="v">{c.location}</div>
            </div>
          </div>

          <div className="wizard" style={{ padding: 'clamp(22px,4vw,40px)' }}>
            {state.done ? (
              <div className="alert alert-success">Thank you — your message has been sent. We'll be in touch shortly.</div>
            ) : (
              <form className="form" onSubmit={submit} noValidate>
                {spam.fields}
                <div className="form-grid">
                  <Field label="Name" error={state.fields?.name}>
                    <input className="input" value={form.name} onChange={set('name')} required autoComplete="name" />
                  </Field>
                  <Field label="Phone (optional)" error={state.fields?.phone}>
                    <input className="input" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" />
                  </Field>
                </div>
                <Field label="Email" error={state.fields?.email}>
                  <input className="input" type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
                </Field>
                <Field label="Message" error={state.fields?.message}>
                  <textarea className="textarea" value={form.message} onChange={set('message')} required />
                </Field>
                {state.error && <div className="alert alert-error">{state.error}</div>}
                <div>
                  <button className="btn" disabled={state.sending}>{state.sending ? 'Sending…' : 'Send message'}</button>
                </div>
                <p className="small muted" style={{ margin: 0 }}>We only use your details to respond to your enquiry.</p>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
