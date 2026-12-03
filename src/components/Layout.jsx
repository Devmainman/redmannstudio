import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSite, whatsappLink } from '../lib/SiteContext.jsx';
import { WhatsAppIcon } from './ui.jsx';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { Curtain, CursorLabel } from './motion.jsx';

const NAV = [
  ['/portfolio', 'Portfolio'],
  ['/services', 'Services'],
  ['/about', 'About'],
  ['/bookings', 'Packages'],
  ['/contact', 'Contact'],
];

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="REDmann Studios home">
      <span className="logo-word">
        <b>RED</b>mann
      </span>
      <span className="logo-sub">Studios</span>
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    // hide the header while scrolling down, bring it back when scrolling up
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 160);
        last = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [open]);

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''} ${open ? 'menu-open' : ''} ${hidden && !open ? 'is-hidden' : ''}`}>
      <div className="container bar">
        <Logo />
        <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} className="navlink">
              {label}
            </NavLink>
          ))}
          <Link to="/bookings#book" className="btn nav-cta">
            Book a Session
          </Link>
        </nav>
        <div className="header-right">
          <LagosClock />
          <Link to="/bookings#book" className="btn btn-sm">
            Book a Session
          </Link>
          <button className="menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? 'Close' : 'Menu'}
            <span className="lines">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

/** Live studio time in Lagos – a small "we're here" signal. Updates once a minute. */
function LagosClock() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit' }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 30000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="clock" aria-label={`Lagos time ${time}`}>
      <i />
      Lagos {time}
    </span>
  );
}

function Footer() {
  const { settings } = useSite();
  const c = settings.contact;
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-cta">
          <h2>
            Have a story <em>worth keeping?</em>
          </h2>
          <a className="footer-mail" href={`mailto:${c.email}`}>
            {c.email}
          </a>
        </div>
        <div className="footer-top">
          <div>
            <p className="footer-tag">
              Love in Every Frame.
              <br />
              Care in Every Detail.
            </p>
          </div>
          <div>
            <h5>Studio</h5>
            <ul>
              <li><Link to="/portfolio">Portfolio</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/bookings">Packages</Link></li>
            </ul>
          </div>
          <div>
            <h5>Book</h5>
            <ul>
              <li><Link to="/bookings#book">Book a session</Link></li>
              <li><Link to="/bookings#enquire">Project enquiry</Link></li>
              <li><Link to="/pay">Pay for a booking</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h5>Contact</h5>
            <ul>
              <li><a href={`mailto:${c.email}`}>{c.email}</a></li>
              <li><a href={whatsappLink(c)} target="_blank" rel="noreferrer">WhatsApp {c.phone}</a></li>
              <li><a href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noreferrer">Instagram @{c.instagram}</a></li>
              <li>{c.location}</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer-word" aria-hidden="true">
        <b>RED</b>mann
      </div>
      <div className="footer-bottom container">
        <span>© {new Date().getFullYear()} REDmann Studios · Lagos, Nigeria</span>
        <span>Photography · Cinematography · Creative Production</span>
      </div>
    </footer>
  );
}

function WhatsAppButton() {
  const { settings } = useSite();
  return (
    <a className="wa" href={whatsappLink(settings.contact)} target="_blank" rel="noreferrer" aria-label="Chat with REDmann on WhatsApp">
      <WhatsAppIcon />
      <span>Chat on WhatsApp</span>
    </a>
  );
}

// Show the wordmark intro only on the first page of a visit
const firstVisit = typeof sessionStorage !== 'undefined' && !sessionStorage.getItem('rm_intro');
if (firstVisit) sessionStorage.setItem('rm_intro', '1');

export default function Layout() {
  const { pathname, hash } = useLocation();
  const [routeCount, setRouteCount] = useState(0);

  // Smooth, weighted scrolling (wheel only — touch keeps native momentum)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, autoRaf: true });
    window.__lenis = lenis;
    return () => {
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  useEffect(() => {
    setRouteCount((c) => c + 1);
  }, [pathname]);

  useEffect(() => {
    const lenis = window.__lenis;
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        return void setTimeout(() => (lenis ? lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView({ behavior: 'smooth' })), 80);
      }
    }
    lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Curtain key={pathname} first={firstVisit && routeCount <= 1} />
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
      <CursorLabel />
    </>
  );
}
