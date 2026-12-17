import { useEffect, useState } from 'react';

// Komponen custom: pilih / ambil foto dari kamera + preview
export default function PhotoPicker({ file, onChange }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) return setUrl(null);
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <div className="photo-picker">
      {url ? <img src={url} alt="Pratinjau foto bukti" /> : <div className="photo-empty">Belum ada foto</div>}
      <label className="btn secondary">
        {file ? 'Ganti foto' : 'Ambil / pilih foto'}
        <input type="file" accept="image/*" capture="user" hidden onChange={(e) => onChange(e.target.files[0] || null)} />
      </label>
    </div>
  );
}
