import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { useSite } from '../lib/SiteContext.jsx';
import { Field, Spinner } from '../components/ui.jsx';
import { useToast } from './AdminLayout.jsx';
import { DropZone, useUploader } from './ImageUploader.jsx';

export function AdminProjects() {
  const { data, loading, reload } = useApi('/projects?all=1', { auth: true });
  const { settings } = useSite();
  const toast = useToast();
  const [cat, setCat] = useState('');
  const list = (data || []).filter((p) => !cat || p.category === cat);

  const toggle = async (p, key) => {
    try {
      await api(`/projects/${p._id}`, { method: 'PUT', auth: true, body: { [key]: !p[key] } });
      reload();
    } catch (e) {
      toast(e.message, true);
    }
  };

  return (
    <>
      <div className="admin-head">
        <h1>Portfolio</h1>
        <Link to="/admin/projects/new" className="btn btn-sm">+ New project</Link>
      </div>
      <div className="toolbar">
        <select className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          {settings.meta.portfolioCategories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>
      </div>
      {loading ? (
        <Spinner />
      ) : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th></th><th>Project</th><th>Category</th><th>Images</th><th>Featured</th><th>Published</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id}>
                  <td style={{ width: 70 }}>{p.cover && <img src={p.cover.src} alt="" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 4 }} />}</td>
                  <td><Link className="link" to={`/admin/projects/${p._id}`}>{p.title}</Link><div className="small muted">/{p.slug}</div></td>
                  <td className="small">{settings.meta.portfolioCategories.find((c) => c.key === p.category)?.label}</td>
                  <td>{p.images.length}</td>
                  <td><label className="switch"><input type="checkbox" checked={p.featured} onChange={() => toggle(p, 'featured')} /></label></td>
                  <td><label className="switch"><input type="checkbox" checked={p.published} onChange={() => toggle(p, 'published')} /></label></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

const EMPTY = { title: '', category: 'portrait-lifestyle', summary: '', description: '', client: '', location: '', shotOn: '', videoUrl: '', featured: false, published: true, order: 0, images: [], cover: null };

export function AdminProjectEdit() {
  const { id } = useParams();
  const isNew = id === 'new';
  const nav = useNavigate();
  const toast = useToast();
  const { settings } = useSite();
  const { upload, uploading, progress } = useUploader();
  const [p, setP] = useState(isNew ? EMPTY : null);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (!isNew) api(`/projects/id/${id}`, { auth: true }).then((d) => setP({ ...EMPTY, ...d, shotOn: d.shotOn ? d.shotOn.slice(0, 10) : '' }));
  }, [id, isNew]);

  if (!p) return <Spinner />;

  const addFiles = async (files) => {
    const imgs = await upload(files);
    if (imgs.length) {
      const withAlt = imgs.map((i) => ({ ...i, alt: p.title }));
      setP((x) => ({ ...x, images: [...x.images, ...withAlt], cover: x.cover || withAlt[0] }));
    }
  };
  const move = (i, d) => setP((x) => {
    const images = [...x.images];
    const j = i + d;
    if (j < 0 || j >= images.length) return x;
    [images[i], images[j]] = [images[j], images[i]];
    return { ...x, images };
  });
  const remove = (i) => setP((x) => {
    const images = x.images.filter((_, k) => k !== i);
    const cover = x.cover?.src === x.images[i].src ? images[0] || null : x.cover;
    return { ...x, images, cover };
  });

  const save = async () => {
    setSaving(true);
    const body = { ...p, shotOn: p.shotOn || null, order: Number(p.order) || 0 };
    ['_id', 'slug', 'createdAt', 'updatedAt', '__v'].forEach((k) => delete body[k]);
    try {
      const saved = await api(isNew ? '/projects' : `/projects/${id}`, { method: isNew ? 'POST' : 'PUT', auth: true, body });
      toast('Project saved');
      if (isNew) nav(`/admin/projects/${saved._id}`, { replace: true });
    } catch (e) {
      toast(e.message, true);
    } finally {
      setSaving(false);
    }
  };

  const del = async () => {
    if (!confirm('Delete this project and its uploaded images permanently?')) return;
    await api(`/projects/${id}`, { method: 'DELETE', auth: true });
    toast('Project deleted');
    nav('/admin/projects');
  };

  return (
    <>
      <div className="admin-head">
        <h1>{isNew ? 'New project' : p.title}</h1>
        <div className="btn-row">
          {!isNew && p.published && <a className="btn btn-ghost btn-sm" href={`/portfolio/${p.slug}`} target="_blank" rel="noreferrer">View ↗</a>}
          <button className="btn btn-sm" onClick={save} disabled={saving || !p.title}>{saving ? 'Saving…' : 'Save project'}</button>
        </div>
      </div>
      <div className="panel">
        <div className="form-grid">
          <Field label="Title"><input className="input" value={p.title} onChange={(e) => set('title', e.target.value)} /></Field>
          <Field label="Category">
            <select className="select" value={p.category} onChange={(e) => set('category', e.target.value)}>
              {settings.meta.portfolioCategories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </Field>
          <Field label="Client (optional)"><input className="input" value={p.client} onChange={(e) => set('client', e.target.value)} /></Field>
          <Field label="Location"><input className="input" value={p.location} onChange={(e) => set('location', e.target.value)} /></Field>
          <Field label="Date shot"><input className="input" type="date" value={p.shotOn} onChange={(e) => set('shotOn', e.target.value)} /></Field>
          <Field label="Video link (YouTube / Vimeo)"><input className="input" value={p.videoUrl} onChange={(e) => set('videoUrl', e.target.value)} /></Field>
        </div>
        <Field label="Short summary" hint="Shown under the title and used for search engines."><input className="input" value={p.summary} onChange={(e) => set('summary', e.target.value)} /></Field>
        <Field label="Story / description"><textarea className="textarea" value={p.description} onChange={(e) => set('description', e.target.value)} /></Field>
        <div className="btn-row" style={{ marginTop: 14 }}>
          <label className="switch"><input type="checkbox" checked={p.published} onChange={(e) => set('published', e.target.checked)} /> Published</label>
          <label className="switch"><input type="checkbox" checked={p.featured} onChange={(e) => set('featured', e.target.checked)} /> Featured on homepage</label>
          <label className="switch">Order <input className="inline-input" type="number" value={p.order} onChange={(e) => set('order', e.target.value)} /></label>
        </div>
      </div>
      <div className="panel">
        <h2>Images ({p.images.length})</h2>
        <DropZone onFiles={addFiles} label={uploading ? `Uploading & optimising ${progress}…` : undefined} />
        <div className="thumbs" style={{ marginTop: 14 }}>
          {p.images.map((img, i) => (
            <div key={img.src} className={`thumb ${p.cover?.src === img.src ? 'cover' : ''}`}>
              <img src={img.src} alt="" />
              {p.cover?.src === img.src && <span className="badge">Cover</span>}
              <div className="acts">
                <button onClick={() => move(i, -1)} title="Move left">←</button>
                <button onClick={() => set('cover', img)} title="Use as cover">★</button>
                <button onClick={() => move(i, 1)} title="Move right">→</button>
                <button onClick={() => remove(i)} title="Remove">✕</button>
              </div>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>Remember to save after changing images.</p>
      </div>
      {!isNew && <button className="btn btn-ghost btn-sm" style={{ marginTop: 18 }} onClick={del}>Delete project</button>}
    </>
  );
}
