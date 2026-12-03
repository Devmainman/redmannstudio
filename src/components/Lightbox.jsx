import { useEffect } from 'react';

export default function Lightbox({ images, index, onClose, onIndex }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % images.length);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + images.length) % images.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [index, images.length, onClose, onIndex]);

  const img = images[index];
  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <img src={img.src} srcSet={img.srcSet} sizes="100vw" alt={img.alt || ''} onClick={(e) => e.stopPropagation()} />
      <button className="lb-close" aria-label="Close" onClick={onClose}>×</button>
      {images.length > 1 && (
        <>
          <button className="lb-prev" aria-label="Previous" onClick={(e) => (e.stopPropagation(), onIndex((index - 1 + images.length) % images.length))}>‹</button>
          <button className="lb-next" aria-label="Next" onClick={(e) => (e.stopPropagation(), onIndex((index + 1) % images.length))}>›</button>
        </>
      )}
      <div className="lb-count">{index + 1} / {images.length}</div>
    </div>
  );
}
