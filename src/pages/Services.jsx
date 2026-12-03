import { Link } from 'react-router-dom';
import { useApi, useMeta } from '../lib/hooks.js';
import { Img, Reveal, Spinner } from '../components/ui.jsx';
import { Parallax, PageHero, TitleReveal } from '../components/motion.jsx';
import { naira } from '../lib/format.js';

export default function Services() {
  const { data, loading } = useApi('/services');
  useMeta('Services', 'Portrait, family, pre-wedding, wedding, event, fashion, commercial photography and cinematography in Lagos.');

  return (
    <>
      <PageHero index="03" label="Services" title="Photography & film, made with care." accent={3} lead="From intimate portraits to full-scale productions. Portrait, family and pre-wedding sessions can be booked online; everything else receives a tailored quotation." />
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
                <span className="svc-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h2>{s.title}</h2>
                {s.tagline && <p className="svc-tagline">{s.tagline}</p>}
                <p className="muted">{s.description}</p>
                {s.highlights?.length > 0 && (
                  <ul>
                    {s.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                )}
                <p className="small muted" style={{ marginBottom: 24 }}>
                  {s.startingFrom ? (
                    <>
                      Packages from <strong style={{ color: 'var(--charcoal)', fontSize: 18 }}>{naira(s.startingFrom)}</strong>
                    </>
                  ) : (
                    'Priced by custom quotation'
                  )}
                </p>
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
