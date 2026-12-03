import { Link } from 'react-router-dom';
import { useApi, useMeta } from '../lib/hooks.js';
import { Img, Reveal, Spinner } from '../components/ui.jsx';
import { Parallax, TitleReveal } from '../components/motion.jsx';
import { naira } from '../lib/format.js';

export default function Services() {
  const { data, loading } = useApi('/services');
  useMeta('Services', 'Portrait, family, pre-wedding, wedding, event, fashion, commercial photography and cinematography in Lagos.');

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Services</span>
          <TitleReveal className="h1" text="Photography & film, made with care." italicLast />
          <p className="lead">
            From intimate portraits to full-scale productions. Standard portrait, family and pre-wedding sessions can be booked online; everything else
            receives a tailored quotation.
          </p>
        </div>
      </section>
      <section style={{ paddingBottom: 'clamp(72px,10vw,140px)' }}>
        <div className="container">
          {loading && <Spinner />}
          {(data || []).map((s, i) => (
            <div className="svc-row" id={s.key} key={s._id}>
              <Reveal className="svc-row-media parallax-frame">
                <Parallax speed={40}>
                  <Img image={s.image} alt={s.image?.alt || s.title} sizes="(max-width:860px) 100vw, 50vw" />
                </Parallax>
              </Reveal>
              <Reveal>
                <span className="eyebrow">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="h2" style={{ fontFamily: 'var(--serif)', fontWeight: 400, fontSize: 'clamp(32px,3.6vw,48px)' }}>{s.title}</h2>
                {s.tagline && <p className="lead" style={{ marginTop: 10 }}>{s.tagline}</p>}
                <p>{s.description}</p>
                {s.highlights?.length > 0 && (
                  <ul>
                    {s.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                )}
                {s.startingFrom ? <p className="small muted">Packages from <strong style={{ color: 'var(--oxblood)' }}>{naira(s.startingFrom)}</strong></p> : null}
                <div className="btn-row">
                  {(s.bookingType === 'standard' || s.bookingType === 'both') && (
                    <Link to={`/bookings?category=${s.packageCategory || 'portrait'}#book`} className="btn">View packages & book</Link>
                  )}
                  {(s.bookingType === 'custom' || s.bookingType === 'both') && (
                    <Link
                      to={`/bookings?service=${s.key === 'weddings' ? 'wedding' : s.key}#enquire`}
                      className={s.bookingType === 'both' ? 'btn btn-ghost' : 'btn'}
                    >
                      {s.bookingType === 'both' ? 'Wedding enquiry' : 'Request a quote'}
                    </Link>
                  )}
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
