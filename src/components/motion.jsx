import { Fragment, useEffect, useRef, useState } from 'react';
import { m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

const EASE = [0.22, 0.61, 0.36, 1];

/** Fade + rise when scrolled into view (runs once). */
export function Reveal({ as = 'div', delay = 0, y = 28, className = '', children, ...rest }) {
  const reduce = useReducedMotion();
  const Tag = m[as] || m.div;
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Headline whose words slide up from a mask. */
export function TitleReveal({ text, as = 'h1', className = '', delay = 0, italicLast = false, accent = italicLast ? 1 : 0 }) {
  const reduce = useReducedMotion();
  const Tag = as;
  const words = String(text).split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word-mask" aria-hidden="true">
            <m.span
              className="word-inner"
              style={i >= words.length - accent ? { fontStyle: 'italic', color: 'var(--oxblood)' } : undefined}
              initial={reduce ? false : { y: '110%' }}
              whileInView={{ y: '0%' }}
              viewport={{ once: true }}
              transition={{ duration: 0.85, ease: EASE, delay: delay + i * 0.05 }}
            >
              {w}
            </m.span>
          </span>
          {/* the space must sit outside the inline-block mask or it collapses */}
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <m.span style={{ opacity }} className="sw-word">
      {children}{' '}
    </m.span>
  );
}

/**
 * Paragraph that lights up word-by-word as it scrolls through the viewport.
 * Tokens like "@0" insert a small rounded photo chip from `chips`.
 */
export function ScrollWords({ text, className = '', emphasis = [], chips = [] }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  const label = words.filter((w) => !/^@\d+$/.test(w)).join(' ');
  return (
    <p ref={ref} className={className} aria-label={label}>
      <span aria-hidden="true">
        {words.map((w, i) => {
          const chip = w.match(/^@(\d+)$/);
          const range = [i / words.length, (i + 1) / words.length];
          if (chip) {
            const src = chips[Number(chip[1])];
            return src ? (
              <Word key={i} progress={scrollYProgress} range={range}>
                <span className="chip"><img src={src} alt="" loading="lazy" /></span>
              </Word>
            ) : null;
          }
          return (
            <Word key={i} progress={scrollYProgress} range={range}>
              {emphasis.includes(i) ? <em>{w}</em> : w}
            </Word>
          );
        })}
      </span>
    </p>
  );
}

/** Moves children vertically at a different speed than the page. */
export function Parallax({ speed = 60, className = '', children, style }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [speed, -speed]);
  return (
    <m.div ref={ref} className={className} style={{ ...style, y }}>
      {children}
    </m.div>
  );
}

/** Infinite CSS marquee (GPU transform, no JS per frame). */
export function Marquee({ items, className = '', speed = 40 }) {
  const row = (
    <div className="marquee-row" aria-hidden="true">
      {items.map((t, i) => (
        <span key={i} className="marquee-item">
          {t}
          <span className="marquee-star">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`marquee ${className}`} style={{ '--marquee-speed': `${speed}s` }}>
      <div className="marquee-track">
        {row}
        {row}
      </div>
    </div>
  );
}

/** Button that leans toward the cursor. */
export function Magnetic({ children, strength = 0.3 }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 220, damping: 18 });
  const y = useSpring(0, { stiffness: 220, damping: 18 });
  return (
    <m.span
      ref={ref}
      style={{ x, y, display: 'inline-block' }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => (x.set(0), y.set(0))}
    >
      {children}
    </m.span>
  );
}

/** "View" bubble that follows the mouse over elements with data-cursor="label". Desktop only. */
export function CursorLabel() {
  const [label, setLabel] = useState('');
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    setEnabled(mq.matches);
    if (!mq.matches) return;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = e.target.closest?.('[data-cursor]');
      setLabel(el ? el.getAttribute('data-cursor') : '');
    };
    const clear = () => setLabel('');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', clear, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', clear);
    };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <m.div className="cursor-label" style={{ x: sx, y: sy }} animate={{ scale: label ? 1 : 0, opacity: label ? 1 : 0 }} transition={{ duration: 0.25, ease: EASE }}>
      {label}
    </m.div>
  );
}

/** Oxblood curtain that lifts on every route change (non-blocking: content renders underneath). */
export function Curtain({ first }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <m.div
      className="curtain"
      initial={{ scaleY: 1 }}
      animate={{ scaleY: 0 }}
      transition={{ duration: first ? 0.8 : 0.55, ease: [0.76, 0, 0.24, 1], delay: first ? 0.35 : 0.02 }}
      style={{ originY: 0 }}
    >
      {first && (
        <m.span className="curtain-mark" initial={{ opacity: 0, y: 20 }} animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -10] }} transition={{ duration: 0.8, times: [0, 0.35, 0.65, 1] }}>
          <b>RED</b>mann
        </m.span>
      )}
    </m.div>
  );
}

export { EASE };

/** Shared hero for inner pages: (index) — label, big title with italic accent words, intro. */
export function PageHero({ index, label, title, accent = 2, display = false, lead, aside }) {
  return (
    <section className="page-hero">
      <div className="container">
        <Reveal className="page-index" y={10}>
          <b>({index})</b>
          <i />
          <span>{label}</span>
        </Reveal>
        <div className="page-hero-grid">
          <TitleReveal className={display ? 'display' : 'h1'} text={title} accent={accent} />
          {aside && <Reveal delay={0.3}>{aside}</Reveal>}
        </div>
        {lead && (
          <Reveal delay={0.25}>
            <p className="lead">{lead}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
