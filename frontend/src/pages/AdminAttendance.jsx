import { useEffect, useState } from 'react';
import api, { API_URL, fmtDateTime } from '../api';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';

function PhotoCell({ path, alt, onOpen }) {
  if (!path) return '-';
  return (
    <button className="link" onClick={onOpen}>
      <img className="thumb" src={API_URL + path} alt={alt} />
    </button>
  );
}

export default function AdminAttendance() {
  const [rows, setRows] = useState([]);
  const [emps, setEmps] = useState([]);
  const [f, setF] = useState({ from: '', to: '', employeeId: '' });
  const [photo, setPhoto] = useState(null);

  const load = () => {
    const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
    api.get('/attendance', { params }).then((r) => setRows(r.data));
  };
  useEffect(() => { api.get('/employees').then((r) => setEmps(r.data.filter((e) => e.role === 'EMPLOYEE'))); }, []);
  useEffect(load, [f]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const open = (r, type) =>
  setPhoto(
    type === 'in'
      ? { name: r.employee?.name, label: 'Check in', time: r.checkInAt, path: r.photoPath }
      : { name: r.employee?.name, label: 'Check out', time: r.checkOutAt, path: r.photoPathCheckOut }
  );

  return (
    <section className="panel">
      <h2>Rekap absensi karyawan</h2>
      <div className="filters">
        <Field label="Dari tanggal"><input type="date" value={f.from} onChange={set('from')} /></Field>
        <Field label="Sampai tanggal"><input type="date" value={f.to} onChange={set('to')} /></Field>
        <Field label="Karyawan">
          <select value={f.employeeId} onChange={set('employeeId')}>
            <option value="">Semua karyawan</option>
            {emps.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </Field>
      </div>
      {rows.length === 0 ? <p className="muted">Tidak ada absensi pada filter ini.</p> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Karyawan</th><th>Jabatan</th><th>Waktu Check In</th><th>Waktu Check Out</th><th>Catatan</th><th>Bukti Check In</th><th>Bukti Check Out</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}>
              <td>{r.employee?.name}</td><td>{r.employee?.position || '-'}</td>
              <td>{fmtDateTime(r.checkInAt)}</td>
              <td>{r.checkOutAt ? fmtDateTime(r.checkOutAt) : '-'}</td>
              <td>{r.note || '-'}</td>
              <td><PhotoCell path={r.photoPath} alt={`Foto check in ${r.employee?.name}`} onOpen={() => open(r, 'in')} /></td>
              <td><PhotoCell path={r.photoPathCheckOut} alt={`Foto check out ${r.employee?.name}`} onOpen={() => open(r, 'out')} /></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      {photo && (
        <Modal title={`${photo.name} · ${photo.label} · ${fmtDateTime(photo.time)}`} onClose={() => setPhoto(null)}>
          <img className="full-photo" src={API_URL + photo.path} alt={`Foto bukti ${photo.label}`} />
        </Modal>
      )}
    </section>
  );
}
