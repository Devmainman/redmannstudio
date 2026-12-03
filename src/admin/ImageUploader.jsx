import { useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from './AdminLayout.jsx';

const MAX_EDGE = 2400; // longest side sent to the server
const MAX_BYTES = 4 * 1024 * 1024; // serverless request limit is 4.5 MB

/** Resize/re-encode in the browser so large camera files fit the upload limit. */
async function prepare(file) {
  if (file.size <= MAX_BYTES && file.type === 'image/jpeg') {
    // still downscale very large images to save bandwidth
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp || Math.max(bmp.width, bmp.height) <= MAX_EDGE) return file;
  }
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  for (const q of [0.9, 0.82, 0.72]) {
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', q));
    if (blob && blob.size <= MAX_BYTES) return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  }
  throw new Error(`${file.name} is too large even after compression`);
}

/** Upload images one at a time → backend creates responsive WebP variants → returns image objects */
export function useUploader() {
  const toast = useToast();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
  const upload = async (files) => {
    if (!files?.length) return [];
    setUploading(true);
    const list = [...files];
    const done = [];
    for (let i = 0; i < list.length; i++) {
      setProgress(`${i + 1} / ${list.length}`);
      try {
        const form = new FormData();
        form.append('images', await prepare(list[i]));
        done.push(...(await api('/uploads', { method: 'POST', auth: true, form })));
      } catch (e) {
        toast(`${list[i].name}: ${e.message}`, true);
      }
    }
    setUploading(false);
    setProgress('');
    return done;
  };
  return { upload, uploading, progress };
}

export function DropZone({ onFiles, multiple = true, label }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  return (
    <div
      className={`drop ${over ? 'over' : ''}`}
      onClick={() => input.current.click()}
      onDragOver={(e) => (e.preventDefault(), setOver(true))}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(e.dataTransfer.files);
      }}
    >
      {label || 'Drop images here or click to upload (JPG, PNG, WebP · large photos are resized automatically)'}
      <input ref={input} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => (onFiles(e.target.files), (e.target.value = ''))} />
    </div>
  );
}

/** Single image field (used for services / settings) */
export function SingleImage({ value, onChange }) {
  const { upload, uploading } = useUploader();
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {value?.src && <img src={value.src} alt="" style={{ width: 180, aspectRatio: '4/5', objectFit: 'cover', borderRadius: 4 }} />}
      <DropZone multiple={false} label={uploading ? 'Uploading…' : value?.src ? 'Replace image' : 'Upload image'} onFiles={async (f) => { const [img] = await upload(f); if (img) onChange(img); }} />
    </div>
  );
}
