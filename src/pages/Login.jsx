import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Mail, Lock, Loader2, Shield } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success('Bienvenido, Admin');
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0e11]">
      <div className="bg-[#161a1e] border border-[#2b3139] rounded-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-xl bg-[#00b8d4]/10 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-[#00b8d4]" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#00b8d4] to-[#00e5ff] bg-clip-text text-transparent">BetAll Admin</h1>
          <p className="text-sm text-[#848e9c] mt-1">Panel de administración</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-[#848e9c] mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-[#5e6673]" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1e2329] border border-[#2b3139] rounded-lg pl-10 pr-4 py-2.5 text-[#eaecef] text-sm focus:outline-none focus:border-[#00b8d4]/50"
                placeholder="admin@betall.com" required />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#848e9c] mb-1.5">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-[#5e6673]" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#1e2329] border border-[#2b3139] rounded-lg pl-10 pr-4 py-2.5 text-[#eaecef] text-sm focus:outline-none focus:border-[#00b8d4]/50"
                placeholder="••••••••" required />
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-[#00b8d4] hover:bg-[#00e5ff] text-white font-semibold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}
