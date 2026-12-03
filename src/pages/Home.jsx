import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m } from 'motion/react';
import { useApi, useMeta } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Marquee, Magnetic, Reveal, ScrollWords, TitleReveal } from '../components/motion.jsx';
import Hero3D from '../components/home/Hero3D.jsx';
import { Aperture, FanCTA, FrameColumns, HorizontalWork, PackagesTeaser, Process, ServicesIndex } from '../components/home/Story.jsx';
import { pickSrc } from '../lib/images.js';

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
  const packages = useApi('/packages');

  const projects = all.data || (all.error ? [] : null);
  const featured = (projects || []).filter((p) => p.featured).slice(0, 8);
  const others = (projects || []).filter((p) => !p.featured);
  const apertureImage = settings.hero?.image || featured[0]?.cover;
  const categories = settings.meta.portfolioCategories;
  const chips = (projects || []).slice(0, 3).map((p) => pickSrc(p.cover, 320));
  const fanImages = (projects || []).slice(2, 7).map((p) => p.cover);

  return (
    <>
      {/* Walk through the frames (3D) */}
      <Hero3D hero={settings.hero} projects={projects} />

      {/* What we make */}
      <Marquee className="marquee-big" speed={46} items={['Portraits', 'Families', 'Pre-Weddings', 'Weddings', 'Events', 'Fashion', 'Commercial', 'Film']} />

      {/* (01) Manifesto, lit word by word, with photo chips set into the sentence */}
      <section className="section manifesto">
        <div className="container kicker">
          <div className="kicker-label">
            <b>(01)</b>
            <span>Philosophy</span>
          </div>
          <div>
            <ScrollWords
              className="manifesto-text"
              chips={chips}
              text="We believe every person @0 moment and story deserves thoughtful attention — whatever their status, background or influence. A graduation, @1 a growing family, a wedding, a campaign @2 each one treated with love."
              emphasis={[9, 10, 33]}
            />
            <Reveal className="manifesto-foot">
              <p className="lead" style={{ margin: 0 }}>{settings.intro}</p>
              <Link to="/about" className="link">Read our story</Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* (02) Love · Care · Timelessness through an opening aperture */}
      {apertureImage && <Aperture image={apertureImage} />}

      {/* (03) Featured stories on a film strip */}
      {featured.length > 0 && <HorizontalWork projects={featured} categories={categories} />}

      {/* (04) Services index */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">(04) Services</span>
              <h2 className="h2">
                What we <em>create</em>
              </h2>
            </div>
            <Link to="/services" className="link">All services & details</Link>
          </div>
          {services.data && <ServicesIndex services={services.data} />}
        </div>
      </section>

      {/* (05) Portrait packages */}
      {packages.data && <PackagesTeaser packages={packages.data} />}

      {/* (06) Process */}
      <Process />

      {/* (07) Parallax columns */}
      {others.length > 2 && <FrameColumns projects={others} categories={categories} />}

      {/* Testimonials (only once real ones are published) */}
      {testimonials.data?.length > 0 && <Testimonials items={testimonials.data} />}

      {/* Closing call to action */}
      <FanCTA images={fanImages}>
        <TitleReveal as="h2" className="cta-title" text="Let's create something timeless" italicLast />
        <Reveal delay={0.2}>
          <p className="lead">Book a portrait, family or pre-wedding session online — or tell us about your wedding, event or production.</p>
          <div className="btn-row">
            <Magnetic>
              <Link to="/bookings#book" className="btn">Book a Session</Link>
            </Magnetic>
            <Link to="/bookings#enquire" className="btn btn-ghost">Request a Quote</Link>
          </div>
        </Reveal>
      </FanCTA>
    </>
  );
}
