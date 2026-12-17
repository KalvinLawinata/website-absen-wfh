import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import {useAuth} from'../auth.jsx';
const empty = { name: '', email: '', password: '', position: '', phone: '', role: 'EMPLOYEE', isActive: true };

export default function AdminEmployees() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(null); // null = tertutup
  const [error, setError] = useState('');
  const { user } = useAuth();

  const load = () => api.get('/employees').then((r) => setRows(r.data));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault(); setError('');
    const { id, password, createdAt, ...rest } = form;
    const body = { ...rest, ...(password ? { password } : {}) };
    try {
      if (id) await api.put(`/employees/${id}`, body);
      else await api.post('/employees', body);
      setForm(null); load();
    } catch (err) { setError(errMsg(err)); }
  };
  const toggle = async (r) => { await api.put(`/employees/${r.id}`, { isActive: !r.isActive }); load(); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const del = async (r) => {
  if (!confirm(`Hapus karyawan ${r.name}? Seluruh data absensinya ikut terhapus.`)) return;
  try {
    await api.delete(`/employees/${r.id}`);
    load();
  } catch (err) {
    alert(errMsg(err));
  }
};
  return (
    <section className="panel">
      <div className="row-between">
        <h2>Data karyawan</h2>
        <button className="btn" onClick={() => { setError(''); setForm(empty); }}>Tambah karyawan</button>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Nama</th><th>Email</th><th>Jabatan</th><th>Telepon</th><th>Peran</th><th>Status</th><th></th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id}>
            <td>{r.name}</td><td>{r.email}</td><td>{r.position || '-'}</td><td>{r.phone || '-'}</td>
            <td>{r.role === 'ADMIN' ? 'Admin HRD' : 'Karyawan'}</td>
            <td><span className={`tag ${r.isActive ? 'on' : 'off'}`}>{r.isActive ? 'Aktif' : 'Nonaktif'}</span></td>
            <td className="actions">
              <button className="btn ghost" onClick={() => { setError(''); setForm({ ...r, password: '' }); }}>Ubah</button>
              <button className="btn ghost" onClick={() => toggle(r)}>{r.isActive ? 'Nonaktifkan' : 'Aktifkan'}</button>
              {r.id !== user.id && (
                <button className="btn ghost danger" onClick={() => del(r)}>Hapus</button>
              )}
            </td>
          </tr>
        ))}</tbody>
      </table></div>

      {form && (
        <Modal title={form.id ? 'Ubah karyawan' : 'Tambah karyawan'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="grid-form">
            <Field label="Nama lengkap"><input required value={form.name} onChange={set('name')} /></Field>
            <Field label="Email"><input type="email" required value={form.email} onChange={set('email')} /></Field>
            <Field label={form.id ? 'Password baru (kosongkan jika tidak diubah)' : 'Password'}>
              <input type="password" minLength={6} required={!form.id} value={form.password} onChange={set('password')} />
            </Field>
            <Field label="Jabatan"><input value={form.position || ''} onChange={set('position')} /></Field>
            <Field label="Telepon"><input value={form.phone || ''} onChange={set('phone')} /></Field>
            <Field label="Peran">
              <select value={form.role} onChange={set('role')}>
                <option value="EMPLOYEE">Karyawan</option>
                <option value="ADMIN">Admin HRD</option>
              </select>
            </Field>
            <label className="check"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Akun aktif</label>
            {error && <p className="error full" role="alert">{error}</p>}
            <div className="full"><button className="btn">Simpan</button></div>
          </form>
        </Modal>
      )}
    </section>
  );
}
