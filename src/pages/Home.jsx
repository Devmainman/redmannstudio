import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi, useMeta } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Img, Reveal } from '../components/ui.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import { naira } from '../lib/format.js';

function Testimonials({ items }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 8000);
    return () => clearInterval(t);
  }, [items.length]);
  const t = items[i];
  return (
    <section className="section band-paper">
      <div className="container narrow center">
        <span className="eyebrow">Kind words</span>
        <blockquote key={t._id} className="quote" style={{ margin: 0, animation: 'fadeIn .8s' }}>
          “{t.quote}”
        </blockquote>
        <div className="quote-by">
          {t.name}
          {t.context ? ` · ${t.context}` : ''}
        </div>
        {items.length > 1 && (
          <div className="dots">
            {items.map((x, k) => (
              <button key={x._id} className={k === i ? 'active' : ''} aria-label={`Testimonial ${k + 1}`} onClick={() => setI(k)} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  const { settings } = useSite();
  useMeta(null, settings.seo?.description);
  const featured = useApi('/projects?featured=1&limit=5');
  const selected = useApi('/projects?limit=9');
  const services = useApi('/services');
  const testimonials = useApi('/testimonials');
  const hero = settings.hero || {};

  const featuredIds = new Set((featured.data || []).map((p) => p._id));
  const more = (selected.data || []).filter((p) => !featuredIds.has(p._id)).slice(0, 6);

  return (
    <>
      {/* 1 · Hero */}
      <section className="hero">
        <div className="hero-media">
          {hero.video ? (
            <video src={hero.video} autoPlay muted loop playsInline poster={hero.image?.src} />
          ) : (
            hero.image && <img src={hero.image.src} srcSet={hero.image.srcSet} sizes="100vw" alt={hero.image.alt || ''} fetchPriority="high" />
          )}
        </div>
        <div className="container hero-content">
          <span className="eyebrow">{hero.eyebrow}</span>
          <h1 className="display">
            {hero.title}
            <br />
            <em>{hero.subtitle}</em>
          </h1>
          <p className="lead">Photography and cinematography for the people, moments and stories that matter — made in Lagos.</p>
          <div className="btn-row">
            <Link to="/bookings#book" className="btn btn-light">Book a Session</Link>
            <Link to="/portfolio" className="btn btn-outline-light">View Portfolio</Link>
          </div>
        </div>
      </section>

      {/* 2 · Introduction */}
      <section className="section">
        <div className="container split split-wide">
          <Reveal>
            <span className="eyebrow">REDmann Studios</span>
            <h2 className="h2">A creative studio built on love, care and craft.</h2>
          </Reveal>
          <Reveal>
            <p className="lead">{settings.intro}</p>
            <Link to="/about" className="link">Our story</Link>
          </Reveal>
        </div>
      </section>

      {/* 3 · Featured projects */}
      {featured.data?.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Featured work</span>
                <h2 className="h2">Stories we've told</h2>
              </div>
              <Link to="/portfolio" className="link">All projects</Link>
            </div>
            <div className="featured-grid">
              {featured.data.map((p, i) => (
                <Reveal key={p._id}>
                  <ProjectCard project={p} wide={i === 0} sizes={i === 0 ? '(max-width:760px) 100vw, 58vw' : '(max-width:760px) 50vw, 33vw'} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4 · Services */}
      <section className="section band-paper">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Services</span>
              <h2 className="h2">What we create</h2>
            </div>
            <Link to="/services" className="link">Explore services</Link>
          </div>
          <div className="svc-list">
            {(services.data || []).map((s, i) => (
              <Link key={s._id} to={`/services#${s.key}`} className="svc-item">
                <span className="svc-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <div className="svc-title">{s.title}</div>
                  <div className="svc-tag">
                    {s.tagline}
                    {s.startingFrom ? ` · from ${naira(s.startingFrom)}` : ''}
                  </div>
                </div>
                <span className="svc-arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5 · Selected portfolio */}
      {more.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Selected portfolio</span>
                <h2 className="h2">Recent frames</h2>
              </div>
            </div>
            <div className="masonry">
              {more.map((p) => (
                <Reveal key={p._id}>
                  <ProjectCard project={p} sizes="(max-width:760px) 100vw, 33vw" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6 · Philosophy */}
      <section className="section band-wine">
        <div className="container narrow center">
          <span className="eyebrow">{settings.philosophy?.title || 'Love & Timelessness'}</span>
          <p className="statement">
            Every person, moment and story <em>deserves</em> thoughtful attention.
          </p>
          <p className="lead" style={{ color: 'rgba(242,237,229,.8)', marginTop: 28 }}>{settings.philosophy?.body}</p>
        </div>
      </section>

      {/* 7 · Testimonials */}
      {testimonials.data?.length > 0 && <Testimonials items={testimonials.data} />}

      {/* 8 · Booking CTA */}
      <section className="section">
        <div className="container split">
          <Img image={settings.hero?.ctaImage || { src: 'https://picsum.photos/seed/redmann-cta/1200/900', alt: '' }} style={{ aspectRatio: '4/3' }} />
          <Reveal>
            <span className="eyebrow">Let's create together</span>
            <h2 className="h1">Your story, treated with care.</h2>
            <p className="lead" style={{ margin: '20px 0 32px' }}>
              Book a portrait, family or pre-wedding session online, or tell us about your wedding, event or production and we'll prepare a tailored quotation.
            </p>
            <div className="btn-row">
              <Link to="/bookings#book" className="btn">Book a Session</Link>
              <Link to="/bookings#enquire" className="btn btn-ghost">Request a Quote</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
