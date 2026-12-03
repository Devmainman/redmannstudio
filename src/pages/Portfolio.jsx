import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApi, useMeta } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Img, Reveal, Spinner } from '../components/ui.jsx';
import { TitleReveal } from '../components/motion.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import Lightbox from '../components/Lightbox.jsx';
import { embedUrl, prettyDate } from '../lib/format.js';

export function Portfolio() {
  const { settings } = useSite();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const { data, loading, error } = useApi(`/projects${category ? `?category=${category}` : ''}`);
  useMeta('Portfolio', 'Portrait, fashion, wedding, event, commercial and cinematography work by REDmann Studios, Lagos.');
  const cats = settings.meta.portfolioCategories;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Portfolio</span>
          <TitleReveal className="h1" text="Love in every frame." italicLast />
          <p className="lead">A selection of portraits, celebrations, campaigns and films — each one made with intention.</p>
        </div>
      </section>
      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="filters" role="tablist">
            <button className={!category ? 'active' : ''} onClick={() => setParams({})}>All</button>
            {cats.map((c) => (
              <button key={c.key} className={category === c.key ? 'active' : ''} onClick={() => setParams({ category: c.key })}>
                {c.label}
              </button>
            ))}
          </div>
          {loading ? (
            <Spinner />
          ) : error ? (
            <div className="alert alert-error">{error.message}</div>
          ) : data.length === 0 ? (
            <p className="muted center" style={{ padding: '60px 0' }}>New work in this category is coming soon.</p>
          ) : (
            <div className="masonry">
              {data.map((p) => (
                <Reveal key={p._id}>
                  <ProjectCard project={p} sizes="(max-width:760px) 100vw, 33vw" />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function ProjectDetail() {
  const { slug } = useParams();
  const { settings } = useSite();
  const { data: p, loading, error } = useApi(`/projects/${slug}`);
  const [lb, setLb] = useState(null);
  useMeta(p?.title, p?.summary);

  if (loading) return <Spinner />;
  if (error)
    return (
      <div className="container section center">
        <h1 className="h1">Project not found</h1>
        <p><Link className="link" to="/portfolio">Back to portfolio</Link></p>
      </div>
    );

  const cat = settings.meta.portfolioCategories.find((c) => c.key === p.category);
  const video = embedUrl(p.videoUrl);
  const gallery = p.images?.length ? p.images : p.cover ? [p.cover] : [];

  return (
    <>
      <section className="page-hero">
        <div className="container split split-wide" style={{ alignItems: 'end' }}>
          <div>
            <Link to={`/portfolio?category=${p.category}`} className="eyebrow">{cat?.label}</Link>
            <h1 className="h1">{p.title}</h1>
          </div>
          <div>
            {p.summary && <p className="lead">{p.summary}</p>}
            <p className="small muted" style={{ margin: 0 }}>
              {[p.client, p.location, p.shotOn && prettyDate(p.shotOn, { month: 'long', year: 'numeric' })].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>
      </section>

      {video && (
        <div className="container" style={{ marginBottom: 40 }}>
          <div className="video-embed">
            <iframe src={video} title={p.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
          </div>
        </div>
      )}

      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          {p.description && (
            <div className="narrow" style={{ marginBottom: 56 }}>
              {p.description.split(/\n{2,}/).map((para, i) => (
                <p key={i} className="lead">{para}</p>
              ))}
            </div>
          )}
          <div className="masonry">
            {gallery.map((img, i) => (
              <button key={img.src + i} onClick={() => setLb(i)} style={{ all: 'unset', cursor: 'zoom-in', display: 'block', width: '100%' }} aria-label={`Open image ${i + 1}`}>
                <Img image={img} sizes="(max-width:760px) 100vw, 33vw" alt={img.alt || `${p.title} — image ${i + 1}`} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-paper center">
        <div className="container narrow">
          <h2 className="h1">Have a story like this?</h2>
          <p className="lead" style={{ margin: '18px 0 30px' }}>We'd love to hear about it.</p>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <Link to="/bookings#book" className="btn">Book a Session</Link>
            <Link to="/bookings#enquire" className="btn btn-ghost">Start an Enquiry</Link>
          </div>
        </div>
      </section>

      {lb !== null && <Lightbox images={gallery} index={lb} onClose={() => setLb(null)} onIndex={setLb} />}
    </>
  );
}
