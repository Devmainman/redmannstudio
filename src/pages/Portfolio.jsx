import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApi, useMeta } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Img, Reveal, Spinner } from '../components/ui.jsx';
import { PageHero, Parallax, TitleReveal } from '../components/motion.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import Lightbox from '../components/Lightbox.jsx';
import { embedUrl, prettyDate } from '../lib/format.js';

export function Portfolio() {
  const { settings } = useSite();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  // fetch once, filter in the browser so the category pills can show counts
  const { data: all, loading, error } = useApi('/projects');
  const data = (all || []).filter((p) => !category || p.category === category);
  const count = (key) => (all || []).filter((p) => p.category === key).length;
  useMeta('Portfolio', 'Portrait, fashion, wedding, event, commercial and cinematography work by REDmann Studios, Lagos.');
  const cats = settings.meta.portfolioCategories;

  return (
    <>
      <PageHero index="02" label="Portfolio" title="Love in every frame." accent={2} lead="A selection of portraits, celebrations, campaigns and films — each one made with intention." />
      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="filters" role="tablist">
            <button className={!category ? 'active' : ''} onClick={() => setParams({})}>
              All <sup>{all?.length ?? ''}</sup>
            </button>
            {cats.map((c) => (
              <button key={c.key} className={category === c.key ? 'active' : ''} onClick={() => setParams({ category: c.key })}>
                {c.label} <sup>{all ? count(c.key) : ''}</sup>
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
              {data.map((p, i) => (
                <Reveal key={p._id} delay={(i % 3) * 0.08}>
                  <ProjectCard project={p} index={i} sizes="(max-width:760px) 100vw, 33vw" />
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
      <section className="page-hero" style={{ paddingBottom: 40 }}>
        <div className="container">
          <Reveal className="page-index" y={10}>
            <Link to="/portfolio">
              <b>(02)</b>
            </Link>
            <i />
            <Link to={`/portfolio?category=${p.category}`}>{cat?.label}</Link>
          </Reveal>
          <TitleReveal className="display" text={p.title} accent={p.title.split(' ').length > 1 ? 1 : 0} />
        </div>
      </section>

      {p.cover && (
        <div className="proj-cover">
          <Parallax speed={60} style={{ position: 'absolute', inset: '-8% 0' }}>
            <Img image={p.cover} sizes="100vw" eager alt={p.cover.alt || p.title} style={{ height: '100%' }} />
          </Parallax>
        </div>
      )}

      <div className="container">
        <div className="proj-meta">
          <div><span>Category</span><b>{cat?.label.split(' & ')[0]}</b></div>
          <div><span>Location</span><b>{p.location || 'Lagos'}</b></div>
          <div><span>Client</span><b>{p.client || 'Private'}</b></div>
          <div><span>Frames</span><b>{gallery.length}</b></div>
        </div>
        {p.summary && (
          <Reveal className="narrow" style={{ marginBottom: 48 }}>
            <p className="statement" style={{ fontSize: 'clamp(28px,3vw,44px)' }}>{p.summary}</p>
          </Reveal>
        )}
      </div>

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
          <h2 className="h2">
            Have a story <em>like this?</em>
          </h2>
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
