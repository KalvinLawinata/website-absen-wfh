import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const out = () => { logout(); nav('/login'); };
  return (
    <div className="shell">
      <header className="topbar">
        <strong className="brand">Absensi WFH</strong>
        <nav>
          {user.role === 'ADMIN' ? (
            <>
              <NavLink to="/admin/employees">Data karyawan</NavLink>
              <NavLink to="/admin/attendance">Rekap absensi</NavLink>
            </>
          ) : (
            <NavLink to="/absen">Absen hari ini</NavLink>
          )}
        </nav>
        <div className="who">
          <span>{user.name}</span>
          <button className="btn ghost" onClick={out}>Keluar</button>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
