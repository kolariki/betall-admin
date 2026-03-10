import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Admin from './pages/Admin';

function AdminRoute({ children }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[#0b0e11] flex items-center justify-center text-[#848e9c]">Cargando...</div>;
  if (!user) return <Navigate to="/login" />;
  if (!profile?.is_admin) return <div className="min-h-screen bg-[#0b0e11] flex items-center justify-center text-[#f6465d]">Acceso denegado: solo administradores.</div>;
  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#0b0e11]">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<AdminRoute><Admin /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}
