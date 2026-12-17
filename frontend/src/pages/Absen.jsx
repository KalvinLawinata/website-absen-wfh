import { useEffect, useState } from 'react';
import api, { API_URL, errMsg, fmtDateTime } from '../api';
import Field from '../components/Field.jsx';
import PhotoPicker from '../components/PhotoPicker.jsx';

const localToday = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

// Foto kecil yang bisa diklik; tampil '-' jika belum ada foto
function Thumb({ path, alt }) {
  if (!path) return '-';
  return (
    <a href={API_URL + path} target='_blank' rel='noreferrer'>
      <img className='thumb' src={API_URL + path} alt={alt} />
    </a>
  );
}

export default function Absen() {
  const [rows, setRows] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(new Date());

  const load = () => api.get('/attendance/me').then((r) => setRows(r.data));
  useEffect(() => {
    load();
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Tiga keadaan hari ini: belum check in, sudah check in, sudah check out
  const todayRow = rows.find((r) => r.date === localToday());
  const checkedIn = !!todayRow;
  const checkedOut = !!todayRow?.checkOutAt;

  // mode 'in'  : kirim foto saja       -> POST  /attendance
  // mode 'out' : kirim foto + catatan  -> PATCH /attendance/checkout
  const submit = (mode) => async (e) => {
    e.preventDefault();
    if (!photo) return setMsg({ type: 'error', text: 'Foto bukti wajib diambil sebelum lanjut.' });
    setBusy(true);
    setMsg(null);

    const fd = new FormData();
    fd.append('photo', photo); // nama 'photo' harus sama dengan FileInterceptor('photo') di gateway
    if (mode === 'out') fd.append('note', note);

    try {
      if (mode === 'in') await api.post('/attendance', fd);
      else await api.patch('/attendance/checkOut', fd);
      setPhoto(null);
      setNote('');
      setMsg({ type: 'ok', text: mode === 'in' ? 'Check in berhasil dicatat.' : 'Check out berhasil dicatat.' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className='panel clock'>
        <div>
          <p className='muted'>{now.toLocaleDateString('id-ID', { dateStyle: 'full' })}</p>
          <div className='time'>{now.toLocaleTimeString('id-ID')}</div>
        </div>

        <div className='absen-form'>
          {/* Keadaan 1: belum check in -> form foto saja */}
          {!checkedIn && (
            <form onSubmit={submit('in')} className='absen-form'>
              <h2>Check in</h2>
              <PhotoPicker file={photo} onChange={setPhoto} />
              <button className='btn' disabled={busy}>{busy ? 'Mengirim…' : 'Check in sekarang'}</button>
            </form>
          )}

          {/* Keadaan 2: sudah check in, belum check out -> form foto + catatan */}
          {checkedIn && !checkedOut && (
            <form onSubmit={submit('out')} className='absen-form'>
              <h2>Check out</h2>
              <p className='muted'>Anda check in pukul {fmtDateTime(todayRow.checkInAt)}.</p>
              <PhotoPicker file={photo} onChange={setPhoto} />
              <Field label='Catatan pekerjaan hari ini'>
                <textarea
                  rows='2'
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder='Contoh: menyelesaikan laporan mingguan'
                />
              </Field>
              <button className='btn' disabled={busy}>{busy ? 'Mengirim…' : 'Check out sekarang'}</button>
            </form>
          )}

          {/* Keadaan 3: sudah check out -> selesai */}
          {checkedOut && <p className='ok-note'>Anda sudah absen hari ini.</p>}

          {/* Pesan ditaruh di luar tiga blok agar tidak hilang saat tampilan berganti */}
          {msg && <p className={msg.type === 'ok' ? 'ok-note' : 'error'} role='alert'>{msg.text}</p>}
        </div>
      </section>

      <section className='panel'>
        <h2>Riwayat absensi</h2>
        {rows.length === 0 ? (
          <p className='muted'>Belum ada absensi. Ambil foto lalu tekan “Check in sekarang”.</p>
        ) : (
          <div className='table-wrap'>
            <table>
              <thead>
                <tr>
                  <th>Waktu Check In</th>
                  <th>Waktu Check Out</th>
                  <th>Catatan</th>
                  <th>Foto Check In</th>
                  <th>Foto Check Out</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{fmtDateTime(r.checkInAt)}</td>
                    <td>{r.checkOutAt ? fmtDateTime(r.checkOutAt) : '-'}</td>
                    <td>{r.note || '-'}</td>
                    <td><Thumb path={r.photoPath} alt='Foto check in' /></td>
                    <td><Thumb path={r.photoPathCheckOut} alt='Foto check out' /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}