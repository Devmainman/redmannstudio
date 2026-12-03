import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m, useMotionValueEvent, useScroll, useSpring, useTransform, useMotionValue } from 'motion/react';
import { pickSrc } from '../../lib/images.js';
import { naira } from '../../lib/format.js';
import { Img } from '../ui.jsx';
import { Reveal } from '../motion.jsx';

/* ------------------------------------------------------------------ */
/* Aperture: a lens opens from f/16 to f/1.4 and reveals the full frame */
/* ------------------------------------------------------------------ */
const STOPS = ['16', '11', '8', '5.6', '4', '2.8', '2', '1.4'];
const PHRASES = [
  { word: 'Love.', line: 'Every session begins with genuine care for the people in front of the lens.' },
  { word: 'Care.', line: 'Thoughtful planning, gentle direction and patient, detailed editing.' },
  { word: 'Timelessness.', line: 'Images that will feel as meaningful in twenty years as they do today.' },
];

function Phrase({ p, range, last, children }) {
  const opacity = useTransform(p, range, last ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(p, [range[0], range[1]], [50, 0]);
  return (
    <m.div className="ap-phrase" style={{ opacity, y }}>
      {children}
    </m.div>
  );
}

export function Aperture({ image }) {
  const ref = useRef(null);
  const fstop = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const clip = useTransform(p, [0.04, 0.62], ['circle(12% at 50% 50%)', 'circle(78% at 50% 50%)']);
  const scale = useTransform(p, [0, 1], [1.3, 1]);
  const dialRot = useTransform(p, [0, 0.62], [0, -160]);
  const dialScale = useTransform(p, [0.04, 0.62], [1, 3.2]);
  const dialOpacity = useTransform(p, [0.45, 0.62], [1, 0]);
  const shade = useTransform(p, [0.3, 0.6], [0, 0.75]);

  useMotionValueEvent(p, 'change', (v) => {
    const i = Math.min(STOPS.length - 1, Math.floor((Math.min(v, 0.62) / 0.62) * STOPS.length));
    if (fstop.current) fstop.current.textContent = `f/${STOPS[i]}`;
  });

  const ticks = Array.from({ length: 72 }, (_, i) => i);
  return (
    <section ref={ref} className="ap">
      <div className="ap-sticky">
        <m.div className="ap-image" style={{ clipPath: clip }}>
          <m.img src={pickSrc(image, 1600)} alt="" style={{ scale }} loading="lazy" />
          <m.div className="ap-shade" style={{ opacity: shade }} />
        </m.div>

        <m.svg className="ap-dial" viewBox="0 0 400 400" style={{ rotate: dialRot, scale: dialScale, opacity: dialOpacity }} aria-hidden="true">
          <circle cx="200" cy="200" r="150" fill="none" stroke="currentColor" strokeOpacity=".35" />
          <circle cx="200" cy="200" r="178" fill="none" stroke="currentColor" strokeOpacity=".2" />
          {ticks.map((i) => (
            <line key={i} x1="200" y1={i % 9 === 0 ? 22 : 30} x2="200" y2="40" stroke="currentColor" strokeOpacity={i % 9 === 0 ? 0.8 : 0.35} transform={`rotate(${i * 5} 200 200)`} />
          ))}
          {STOPS.map((s, i) => (
            <text key={s} x="200" y="14" textAnchor="middle" fontSize="11" fill="currentColor" transform={`rotate(${i * 45} 200 200)`}>
              {s}
            </text>
          ))}
        </m.svg>

        <div className="ap-readout" aria-hidden="true">
          <span ref={fstop}>f/16</span>
          <small>Opening the aperture</small>
        </div>

        <div className="ap-text">
          {PHRASES.map((ph, i) => (
            <Phrase key={ph.word} p={p} last={i === PHRASES.length - 1} range={i === 2 ? [0.68, 0.78] : [0.08 + i * 0.3, 0.16 + i * 0.3, 0.3 + i * 0.3, 0.36 + i * 0.3]}>
              <span className="ap-word">{ph.word}</span>
              <span className="ap-line">{ph.line}</span>
            </Phrase>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- */
/* Featured work: vertical scroll drives a horizontal track */
/* ------------------------------------------------------- */
export function HorizontalWork({ projects, categories }) {
  const ref = useRef(null);
  const track = useRef(null);
  const [dist, setDist] = useState(0);

  useLayoutEffect(() => {
    const measure = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => (ro.disconnect(), window.removeEventListener('resize', measure));
  }, [projects]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section ref={ref} className="hw" style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="hw-sticky">
        <m.div ref={track} className="hw-track" style={{ x }}>
          <div className="hw-intro">
            <span className="eyebrow">Featured work</span>
            <h2 className="hw-title">
              Stories
              <br />
              <em>we've told.</em>
            </h2>
            <p className="muted">Keep scrolling — the frames move sideways.</p>
          </div>
          {projects.map((pr, i) => (
            <Link key={pr._id} to={`/portfolio/${pr.slug}`} className={`hw-card ${i % 2 ? 'hw-card-low' : ''}`} data-cursor="View">
              <div className="hw-img">
                <Img image={pr.cover} sizes="(max-width:760px) 80vw, 34vw" alt={pr.cover?.alt || pr.title} />
              </div>
              <div className="hw-meta">
                <span className="hw-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="hw-name">{pr.title}</span>
                <span className="card-cat">{categories.find((c) => c.key === pr.category)?.label.split(' & ')[0]}</span>
              </div>
            </Link>
          ))}
          <Link to="/portfolio" className="hw-end" data-cursor="Explore">
            <span>All work</span>
            <span className="hw-arrow">→</span>
          </Link>
        </m.div>
        <div className="hw-progress">
          <m.i style={{ scaleX: progress }} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- */
/* Services index with an image preview that follows the cursor   */
/* ------------------------------------------------------------- */
export function ServicesIndex({ services }) {
  const [active, setActive] = useState(-1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28 });
  const sy = useSpring(y, { stiffness: 260, damping: 28 });

  return (
    <div
      className="si"
      onPointerMove={(e) => {
        x.set(e.clientX);
        y.set(e.clientY);
      }}
      onPointerLeave={() => setActive(-1)}
    >
      {services.map((s, i) => (
        <Link
          key={s._id}
          to={`/services#${s.key}`}
          className={`si-row ${active === i ? 'on' : ''} ${active !== -1 && active !== i ? 'dim' : ''}`}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
        >
          <span className="si-num">{String(i + 1).padStart(2, '0')}</span>
          <span className="si-title">{s.title.replace(' Photography', '')}</span>
          <span className="si-tag">
            {s.tagline}
            {s.startingFrom ? <b> · from {naira(s.startingFrom)}</b> : null}
          </span>
          <span className="si-arrow">↗</span>
        </Link>
      ))}
      <m.div className="si-preview" style={{ x: sx, y: sy }} animate={{ opacity: active >= 0 ? 1 : 0, scale: active >= 0 ? 1 : 0.6 }} transition={{ duration: 0.3 }} aria-hidden="true">
        {services.map((s, i) => (
          <img key={s._id} src={pickSrc(s.image, 480)} alt="" style={{ opacity: active === i ? 1 : 0 }} loading="lazy" />
        ))}
      </m.div>
    </div>
  );
}

/* ---------------------------------------------- */
/* Process: from first hello to the final frame    */
/* ---------------------------------------------- */
const STEPS = [
  ['Say hello', 'Book a package online or send us your project details. We reply within one working day.'],
  ['Plan with care', 'We talk through your story, outfits, location and mood so the day feels easy.'],
  ['The session', 'Relaxed, gentle direction. We make space for real moments to unfold.'],
  ['Select & refine', 'You choose your favourite frames; we edit each one with patient, detailed care.'],
  ['Yours to keep', 'Your finished images are delivered beautifully — ready to print, share and treasure.'],
];

export function Process() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] });
  const line = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  return (
    <section ref={ref} className="section pr">
      <div className="container pr-grid">
        <div className="pr-head">
          <span className="eyebrow">The REDmann experience</span>
          <h2 className="pr-title">
            From first hello
            <br />
            <em>to the final frame.</em>
          </h2>
          <Link to="/bookings#book" className="link">Start with step one</Link>
        </div>
        <div className="pr-steps">
          <div className="pr-line">
            <m.i style={{ scaleY: line }} />
          </div>
          {STEPS.map(([t, d], i) => (
            <Reveal key={t} className="pr-step" delay={0.05}>
              <span className="pr-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{t}</h3>
              <p className="muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------- */
/* Selected frames: three columns, three speeds    */
/* ---------------------------------------------- */
export function FrameColumns({ projects }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], [80, -160]);
  const y2 = useTransform(scrollYProgress, [0, 1], [220, -260]);
  const y3 = useTransform(scrollYProgress, [0, 1], [40, -120]);
  const cols = [[], [], []];
  projects.slice(0, 9).forEach((pr, i) => cols[i % 3].push(pr));
  return (
    <section ref={ref} className="fc">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Selected frames</span>
            <h2 className="h2">Recent moments</h2>
          </div>
          <Link to="/portfolio" className="link">Open the portfolio</Link>
        </div>
        <div className="fc-grid">
          {cols.map((col, c) => (
            <m.div key={c} className="fc-col" style={{ y: [y1, y2, y3][c] }}>
              {col.map((pr) => (
                <Link key={pr._id} to={`/portfolio/${pr.slug}`} className="fc-item hover-zoom" data-cursor="View">
                  <Img image={pr.cover} sizes="(max-width:760px) 50vw, 33vw" alt={pr.cover?.alt || pr.title} />
                  <span className="fc-cap">{pr.title}</span>
                </Link>
              ))}
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
