import { Link } from 'react-router-dom';
import { Img } from './ui.jsx';
import { useSite } from '../lib/SiteContext.jsx';

export default function ProjectCard({ project, sizes, wide = false, index }) {
  const { settings } = useSite();
  const cat = settings.meta.portfolioCategories.find((c) => c.key === project.category)?.label;
  return (
    <Link to={`/portfolio/${project.slug}`} className={`card hover-zoom ${wide ? "wide" : ""}`} data-cursor="View">
      <Img image={project.cover} sizes={sizes} alt={project.cover?.alt || project.title} />
      <div className="card-meta">
        <span className="card-num">{index !== undefined ? String(index + 1).padStart(2, '0') : '—'}</span>
        <span className="card-title">{project.title}</span>
        {cat && <span className="card-cat">{cat.split(' & ')[0]}</span>}
      </div>
    </Link>
  );
}
