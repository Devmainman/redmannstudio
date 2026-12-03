import { Link } from 'react-router-dom';
import { useMeta } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Img, Reveal } from '../components/ui.jsx';
import { Parallax, ScrollWords, TitleReveal } from '../components/motion.jsx';

export default function About() {
  const { settings } = useSite();
  const about = settings.about || {};
  useMeta('About', 'The story and philosophy behind REDmann Studios — Love & Care in every frame.');

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">About REDmann</span>
          <TitleReveal className="display" text="Every story deserves care." italicLast />
        </div>
      </section>

      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container split">
          <div className="parallax-frame">
            <Parallax speed={50}>
              <Img image={about.image || { src: 'https://picsum.photos/seed/redmann-about/1200/1500', alt: '' }} style={{ aspectRatio: '4/5' }} />
            </Parallax>
          </div>
          <Reveal>
            <span className="eyebrow">Our story</span>
            <p className="lead">{about.story}</p>
            <span className="eyebrow" style={{ marginTop: 28 }}>Our approach</span>
            <p>{about.approach}</p>
          </Reveal>
        </div>
      </section>

      <section className="section band-wine">
        <div className="container split">
          <div>
            <span className="eyebrow">The meaning of Love & Care</span>
            <ScrollWords
              className="statement"
              text="The value of a story is not measured by status, wealth or influence — only by the people in it."
              emphasis={[14, 15, 16, 17, 18, 19]}
            />
          </div>
          <Reveal>
            <p className="lead" style={{ color: 'rgba(242,237,229,.85)' }}>{settings.philosophy?.body}</p>
            <p style={{ color: 'rgba(242,237,229,.75)' }}>
              A graduation, a growing family, a birthday, a wedding, a campaign or a carefully crafted product — each receives the same intentional
              attention. Love and care shape every part of the experience, from the first message to the final delivered image.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">What guides us</span>
              <h2 className="h2">Our values</h2>
            </div>
          </div>
          <div className="values">
            {(about.values || []).map((v) => (
              <div key={v.title}>
                <h3>{v.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-paper center">
        <div className="container narrow">
          <p className="statement">Love in Every Frame. <em>Care in Every Detail.</em></p>
          <div className="btn-row" style={{ justifyContent: 'center', marginTop: 32 }}>
            <Link to="/bookings#book" className="btn">Book a Session</Link>
            <Link to="/portfolio" className="btn btn-ghost">See our work</Link>
          </div>
        </div>
      </section>
    </>
  );
}
