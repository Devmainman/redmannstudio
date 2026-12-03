import { useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from './AdminLayout.jsx';

/** Upload images → backend creates responsive WebP variants → returns image objects */
export function useUploader() {
  const toast = useToast();
  const [uploading, setUploading] = useState(false);
  const upload = async (files) => {
    if (!files?.length) return [];
    setUploading(true);
    try {
      const form = new FormData();
      [...files].forEach((f) => form.append('images', f));
      return await api('/uploads', { method: 'POST', auth: true, form });
    } catch (e) {
      toast(e.message, true);
      return [];
    } finally {
      setUploading(false);
    }
  };
  return { upload, uploading };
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
      {label || 'Drop images here or click to upload (JPG, PNG, WebP · up to 25MB each)'}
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
