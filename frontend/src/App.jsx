import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Absen from './pages/Absen.jsx';
import AdminEmployees from './pages/AdminEmployees.jsx';
import AdminAttendance from './pages/AdminAttendance.jsx';

function Guard({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return <Layout>{children}</Layout>;
}

function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ADMIN' ? '/admin/employees' : '/absen'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/absen" element={<Guard role="EMPLOYEE"><Absen /></Guard>} />
      <Route path="/admin/employees" element={<Guard role="ADMIN"><AdminEmployees /></Guard>} />
      <Route path="/admin/attendance" element={<Guard role="ADMIN"><AdminAttendance /></Guard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
