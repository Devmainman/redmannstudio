import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, qs } from '../lib/api.js';
import { useMeta } from '../lib/hooks.js';
import { useSite, whatsappLink } from '../lib/SiteContext.jsx';
import { Field, Pill, Spinner } from '../components/ui.jsx';
import { naira, prettyDate, prettyTime } from '../lib/format.js';

function BookingSummary({ b }) {
  const outstanding = Math.max(0, b.pricing.total - b.amountPaid);
  return (
    <table className="price-table" style={{ marginBottom: 24 }}>
      <tbody>
        <tr><th>Reference</th><td><strong>{b.reference}</strong></td></tr>
        <tr><th>Session</th><td>{b.title}</td></tr>
        {b.date && <tr><th>Date</th><td>{prettyDate(b.date)}{b.time ? ` · ${prettyTime(b.time)}` : ''}</td></tr>}
        <tr><th>Status</th><td><Pill value={b.status} /> <Pill value={b.paymentStatus} /></td></tr>
        <tr><th>Total</th><td>{naira(b.pricing.total)}</td></tr>
        <tr><th>Deposit ({b.pricing.depositPercent}%)</th><td>{naira(b.pricing.deposit)}</td></tr>
        <tr><th>Paid</th><td>{naira(b.amountPaid)}</td></tr>
        <tr><th>Outstanding</th><td>{naira(outstanding)}</td></tr>
      </tbody>
    </table>
  );
}

export function Pay() {
  useMeta('Pay for your booking');
  const { settings } = useSite();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ reference: params.get('ref') || '', email: params.get('email') || '' });
  const [booking, setBooking] = useState(null);
  const [st, setSt] = useState({ loading: false, paying: false, error: null });

  const lookup = async (e) => {
    e?.preventDefault();
    setSt({ loading: true, paying: false, error: null });
    try {
      setBooking(await api(`/bookings/lookup${qs(form)}`));
      setSt({ loading: false, paying: false, error: null });
    } catch (err) {
      setBooking(null);
      setSt({ loading: false, paying: false, error: err.message });
    }
  };

  useEffect(() => {
    if (form.reference && form.email) lookup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pay = async () => {
    setSt((s) => ({ ...s, paying: true, error: null }));
    try {
      const { authorizationUrl } = await api('/payments/initialize', { method: 'POST', body: form });
      window.location.href = authorizationUrl;
    } catch (err) {
      setSt((s) => ({ ...s, paying: false, error: err.message }));
    }
  };

  const due = booking
    ? booking.status === 'approved'
      ? { label: 'deposit', amount: booking.pricing.deposit - booking.amountPaid }
      : ['confirmed', 'completed'].includes(booking.status) && booking.amountPaid < booking.pricing.total
        ? { label: 'balance', amount: booking.pricing.total - booking.amountPaid }
        : null
    : null;

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        <span className="eyebrow">Secure payment</span>
        <h1 className="h1" style={{ marginBottom: 28 }}>Pay for your booking</h1>
        {!booking && (
          <form className="form wizard" style={{ padding: 32 }} onSubmit={lookup}>
            <p className="muted" style={{ margin: 0 }}>Enter the booking reference from your email and the email address you booked with.</p>
            <div className="form-grid">
              <Field label="Booking reference">
                <input className="input" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="RMS-261203-XXXXX" />
              </Field>
              <Field label="Email">
                <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
            </div>
            {st.error && <div className="alert alert-error">{st.error}</div>}
            <div><button className="btn" disabled={st.loading}>{st.loading ? 'Finding…' : 'Find my booking'}</button></div>
          </form>
        )}
        {booking && (
          <div className="wizard" style={{ padding: 32 }}>
            <p className="lead">Hello {booking.clientName.split(' ')[0]},</p>
            <BookingSummary b={booking} />
            {booking.status === 'requested' && (
              <div className="alert alert-info">We're still confirming availability for your date. You'll receive a payment link by email once it's approved.</div>
            )}
            {due && due.amount > 0 && (
              <>
                {!settings.meta.paymentsEnabled && (
                  <div className="alert alert-info" style={{ marginBottom: 16 }}>
                    Online payment is being set up. Please <a className="link" href={whatsappLink(settings.contact, `Hello, I'd like to pay for booking ${booking.reference}.`)}>contact us on WhatsApp</a> for transfer details.
                  </div>
                )}
                <button className="btn" onClick={pay} disabled={st.paying || !settings.meta.paymentsEnabled}>
                  {st.paying ? 'Redirecting to Paystack…' : `Pay ${due.label} · ${naira(due.amount)}`}
                </button>
                <p className="small muted" style={{ marginTop: 12 }}>Payments are processed securely by Paystack (card, bank transfer, USSD).</p>
              </>
            )}
            {booking.paymentStatus === 'paid' && <div className="alert alert-success">This booking is fully paid. Thank you!</div>}
            {st.error && <div className="alert alert-error" style={{ marginTop: 16 }}>{st.error}</div>}
          </div>
        )}
      </div>
    </section>
  );
}

export function PaymentVerify() {
  useMeta('Payment status');
  const [params] = useSearchParams();
  const reference = params.get('reference') || params.get('trxref');
  const [st, setSt] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    if (!reference) return setSt({ loading: false, data: null, error: 'No payment reference found.' });
    api(`/payments/verify/${encodeURIComponent(reference)}`)
      .then((data) => setSt({ loading: false, data, error: null }))
      .catch((err) => setSt({ loading: false, data: null, error: err.message }));
  }, [reference]);

  return (
    <section className="section">
      <div className="container center" style={{ maxWidth: 640 }}>
        {st.loading ? (
          <>
            <Spinner />
            <p className="muted">Confirming your payment…</p>
          </>
        ) : st.error ? (
          <>
            <h1 className="h1">We couldn't confirm that payment</h1>
            <p className="lead" style={{ marginTop: 16 }}>{st.error}</p>
            <p>If you were debited, don't worry — we'll reconcile it. Please contact us with your booking reference.</p>
            <Link className="btn" to="/contact">Contact us</Link>
          </>
        ) : st.data.paymentStatus === 'success' ? (
          <>
            <span className="eyebrow">Payment received</span>
            <h1 className="h1">{st.data.booking.status === 'confirmed' ? 'Your booking is confirmed.' : 'Thank you for your payment.'}</h1>
            <p className="lead" style={{ margin: '18px 0' }}>
              Reference <strong>{st.data.booking.reference}</strong> · {st.data.booking.title}
              {st.data.booking.date ? ` · ${prettyDate(st.data.booking.date)}` : ''}
            </p>
            <p>Paid so far: {naira(st.data.booking.amountPaid)} of {naira(st.data.booking.pricing.total)}. A receipt has been sent to your email.</p>
            <Link className="btn" to="/">Back to home</Link>
          </>
        ) : (
          <>
            <h1 className="h1">Payment not completed</h1>
            <p className="lead" style={{ margin: '18px 0' }}>Your payment was {st.data.paymentStatus}. You can try again whenever you're ready.</p>
            <Link className="btn" to={`/pay?ref=${st.data.booking.reference}`}>Try again</Link>
          </>
        )}
      </div>
    </section>
  );
}
