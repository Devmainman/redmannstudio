import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { EASE, Magnetic } from '../motion.jsx';
import { pickSrc } from '../../lib/images.js';

function canUse3D() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Hero3D({ hero = {}, projects }) {
  const reduce = useReducedMotion();
  const section = useRef(null);
  const stage = useRef(null);
  const counter = useRef(null);
  const [mode] = useState(() => (canUse3D() ? '3d' : 'static'));
  const [ready, setReady] = useState(false);
  const total = typeof window !== 'undefined' && window.innerWidth < 760 ? 10 : 16;

  const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] });

  // Scroll story overlays
  const t1Opacity = useTransform(p, [0, 0.16], [1, 0]);
  const t1Scale = useTransform(p, [0, 0.2], [1, 0.9]);
  const t1Y = useTransform(p, [0, 0.2], [0, -60]);
  const t2Opacity = useTransform(p, [0.26, 0.34, 0.5, 0.58], [0, 1, 1, 0]);
  const t2Y = useTransform(p, [0.26, 0.34], [40, 0]);
  const t3Opacity = useTransform(p, [0.7, 0.8], [0, 1]);
  const t3Y = useTransform(p, [0.7, 0.8], [40, 0]);
  const hintOpacity = useTransform(p, [0, 0.04], [1, 0]);
  const bar = useTransform(p, [0, 1], [0, 1]);

  useMotionValueEvent(p, 'change', (v) => {
    if (counter.current) counter.current.textContent = String(1 + Math.round(v * (total - 1))).padStart(2, '0');
  });

  // Lazy-load three.js once the browser is idle and the photos are known
  useEffect(() => {
    if (mode !== '3d' || !projects) return;
    let dispose;
    let cancelled = false;
    const urls = projects.map((pr) => pickSrc(pr.cover, 480)).filter(Boolean); // small textures load fast
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 120));
    const handle = idle(() =>
      import('../../three/frameTunnel.js').then(({ createFrameTunnel }) => {
        if (cancelled || !stage.current) return;
        dispose = createFrameTunnel(stage.current, {
          images: urls,
          getProgress: () => p.get(),
          mobile: window.innerWidth < 760,
          onReady: () => setReady(true),
        });
      })
    );
    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(handle);
      dispose?.();
    };
  }, [mode, projects, p]);

  const ctas = (
    <div className="btn-row hero-ctas">
      <Magnetic>
        <Link to="/bookings#book" className="btn">Book a Session</Link>
      </Magnetic>
      <Link to="/portfolio" className="btn btn-ghost">View Portfolio</Link>
    </div>
  );

  if (mode === 'static') {
    const covers = (projects || []).slice(0, 3);
    return (
      <section className="h3d h3d-static">
        <div className="h3d-collage" aria-hidden="true">
          {covers.map((pr, i) => (
            <img key={pr._id} src={pickSrc(pr.cover, 640)} alt="" className={`h3d-print h3d-print-${i}`} loading="eager" />
          ))}
        </div>
        <div className="h3d-overlay">
          <span className="eyebrow">{hero.eyebrow}</span>
          <h1 className="h3d-title">
            {hero.title}
            <br />
            <em>{hero.subtitle}</em>
          </h1>
          {ctas}
        </div>
      </section>
    );
  }

  return (
    <section ref={section} className="h3d">
      <div className="h3d-sticky">
        <m.div ref={stage} className="h3d-stage" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 1.2 }} />

        <m.div className="h3d-overlay" style={{ opacity: t1Opacity, scale: t1Scale, y: t1Y }}>
          <m.span className="eyebrow" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8, ease: EASE }}>
            {hero.eyebrow}
          </m.span>
          <h1 className="h3d-title">
            {[hero.title, hero.subtitle].map((line, i) => (
              <span className="word-mask" key={i}>
                <m.span
                  className="word-inner"
                  initial={reduce ? false : { y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ delay: 0.75 + i * 0.12, duration: 1, ease: EASE }}
                >
                  {i === 1 ? <em>{line}</em> : line}
                </m.span>
              </span>
            ))}
          </h1>
          <m.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: 0.9, ease: EASE }}>
            <p className="h3d-tagline">Photography and film for the people, moments and stories that matter — made with care in Lagos.</p>
            {ctas}
          </m.div>
        </m.div>

        {/* camera viewfinder framing the whole stage */}
        <m.div className="vf" aria-hidden="true" initial={reduce ? false : { opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 1.2, ease: EASE }}>
          <i />
          <i />
          <i />
          <i />
          <span className="vf-rec">
            <b /> Live view
          </span>
          <span className="vf-focus">ISO 100 · 1/125 · f/2.8</span>
        </m.div>

        <m.div className="h3d-overlay h3d-mid" style={{ opacity: t2Opacity, y: t2Y }} aria-hidden="true">
          <span className="eyebrow">Portraits · Weddings · Events · Film</span>
          <p className="h3d-statement">
            Every portrait, every vow,
            <br />
            every celebration — <em>a story.</em>
          </p>
        </m.div>

        <m.div className="h3d-overlay" style={{ opacity: t3Opacity, y: t3Y }}>
          <span className="eyebrow">Love &amp; Timelessness</span>
          <p className="h3d-statement">
            Your story,
            <br />
            <em>treated with care.</em>
          </p>
          <div className="btn-row hero-ctas">
            <Link to="/bookings#book" className="btn">Begin your booking</Link>
          </div>
        </m.div>

        <m.div className="h3d-hint" style={{ opacity: hintOpacity }} aria-hidden="true">
          <span>Scroll to step inside</span>
          <i />
        </m.div>
        <div className="h3d-meta" aria-hidden="true">
          <span>Frame <b ref={counter}>01</b> / {String(total).padStart(2, '0')}</span>
          <div className="h3d-bar">
            <m.i style={{ scaleX: bar }} />
          </div>
          <span>Scroll · Lagos, Nigeria</span>
        </div>
      </div>
    </section>
  );
}
