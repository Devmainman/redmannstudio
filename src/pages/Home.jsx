import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m } from 'motion/react';
import { useApi, useMeta } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Marquee, Magnetic, Reveal, ScrollWords, TitleReveal } from '../components/motion.jsx';
import Hero3D from '../components/home/Hero3D.jsx';
import { Aperture, FrameColumns, HorizontalWork, Process, ServicesIndex } from '../components/home/Story.jsx';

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
        <AnimatePresence mode="wait">
          <m.div key={t._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}>
            <blockquote className="quote" style={{ margin: 0 }}>“{t.quote}”</blockquote>
            <div className="quote-by">
              {t.name}
              {t.context ? ` · ${t.context}` : ''}
            </div>
          </m.div>
        </AnimatePresence>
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
  const all = useApi('/projects?limit=24');
  const services = useApi('/services');
  const testimonials = useApi('/testimonials');

  const projects = all.data || (all.error ? [] : null);
  const featured = (projects || []).filter((p) => p.featured).slice(0, 6);
  const others = (projects || []).filter((p) => !p.featured);
  const apertureImage = settings.hero?.image || featured[0]?.cover;
  const categories = settings.meta.portfolioCategories;

  return (
    <>
      {/* 1 · Walk through the frames (3D) */}
      <Hero3D hero={settings.hero} projects={projects} />

      {/* 2 · What we make */}
      <Marquee className="marquee-big" items={['Portraits', 'Families', 'Pre-Weddings', 'Weddings', 'Events', 'Fashion', 'Commercial', 'Film']} />

      {/* 3 · Manifesto, lit word by word */}
      <section className="section manifesto">
        <div className="container">
          <span className="eyebrow">REDmann Studios · Lagos</span>
          <ScrollWords
            className="manifesto-text"
            text="We believe every person, moment and story deserves thoughtful attention — regardless of status, background or influence. A graduation, a growing family, a wedding, a campaign: each one treated with love."
            emphasis={[8, 9, 30]}
          />
          <Reveal className="manifesto-foot">
            <p className="lead">{settings.intro}</p>
            <Link to="/about" className="link">Read our story</Link>
          </Reveal>
        </div>
      </section>

      {/* 4 · Love · Care · Timelessness through an opening aperture */}
      {apertureImage && <Aperture image={apertureImage} />}

      {/* 5 · Featured stories, horizontal */}
      {featured.length > 0 && <HorizontalWork projects={featured} categories={categories} />}

      {/* 6 · Services index */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Services</span>
              <TitleReveal as="h2" className="h2" text="What we create" />
            </div>
            <Link to="/services" className="link">All services & details</Link>
          </div>
          {services.data && <ServicesIndex services={services.data} />}
        </div>
      </section>

      {/* 7 · Process */}
      <Process />

      {/* 8 · Parallax columns */}
      {others.length > 2 && <FrameColumns projects={others} />}

      {/* 9 · Testimonials */}
      {testimonials.data?.length > 0 && <Testimonials items={testimonials.data} />}

      {/* 10 · Closing call to action */}
      <section className="cta-final">
        <Marquee className="marquee-cta" speed={30} items={['Love in every frame', 'Care in every detail']} />
        <div className="container center cta-final-inner">
          <TitleReveal as="h2" className="cta-title" text="Let's create something timeless" italicLast />
          <Reveal delay={0.2}>
            <p className="lead">Book a portrait, family or pre-wedding session online — or tell us about your wedding, event or production.</p>
            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <Magnetic>
                <Link to="/bookings#book" className="btn btn-light">Book a Session</Link>
              </Magnetic>
              <Link to="/bookings#enquire" className="btn btn-outline-light">Request a Quote</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
