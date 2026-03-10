import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import {
  Shield, BarChart3, Users, FileText, Plus, CheckCircle, XCircle,
  Gavel, Loader2, AlertTriangle, X, ChevronDown, Activity,
  TrendingUp, DollarSign, UserCheck,
} from 'lucide-react';

const CATEGORIES = ['politics','sports','crypto','entertainment','economy','tech','science','weather','culture','other'];

const TABS = [
  { id: 'markets', label: 'Mercados', icon: BarChart3 },
  { id: 'proposals', label: 'Propuestas', icon: FileText },
  { id: 'users', label: 'Usuarios', icon: Users },
];

function StatusBadge({ status }) {
  const colors = {
    open: 'bg-[#2ebd85]/15 text-[#2ebd85]',
    closed: 'bg-[#f0b90b]/15 text-[#f0b90b]',
    resolved: 'bg-[#848e9c]/15 text-[#848e9c]',
    pending: 'bg-[#f0b90b]/15 text-[#f0b90b]',
    approved: 'bg-[#2ebd85]/15 text-[#2ebd85]',
    rejected: 'bg-[#f6465d]/15 text-[#f6465d]',
  };
  const labels = { open: 'Activo', closed: 'Cerrado', resolved: 'Resuelto', pending: 'Pendiente', approved: 'Aprobada', rejected: 'Rechazada' };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[status] || 'bg-[#2b3139] text-[#848e9c]'}`}>
      {labels[status] || status}
    </span>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative bg-[#161a1e] border border-[#2b3139] rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-[#2b3139]">
          <h3 className="text-lg font-semibold text-[#eaecef]">{title}</h3>
          <button onClick={onClose} className="text-[#848e9c] hover:text-[#eaecef]"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

function StatsCards({ stats }) {
  const items = [
    { label: 'Usuarios', value: stats.totalUsers, icon: Users, color: '#00b8d4' },
    { label: 'Mercados', value: stats.totalMarkets, icon: TrendingUp, color: '#2ebd85' },
    { label: 'Activos', value: stats.activeMarkets, icon: Activity, color: '#f0b90b' },
    { label: 'Volumen', value: `${(stats.totalVolume || 0).toLocaleString()} cr`, icon: DollarSign, color: '#00e5ff' },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {items.map(({ label, value, icon: Icon, color }) => (
        <div key={label} className="bg-[#161a1e] border border-[#2b3139] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Icon className="w-4 h-4" style={{ color }} />
            <span className="text-xs text-[#848e9c]">{label}</span>
          </div>
          <p className="text-xl font-bold text-[#eaecef]">{value}</p>
        </div>
      ))}
    </div>
  );
}

// ===================== MARKETS TAB =====================
function MarketsTab() {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolveModal, setResolveModal] = useState(null);
  const [createModal, setCreateModal] = useState(false);
  const [resolving, setResolving] = useState(false);

  const load = async () => {
    try {
      const data = await api('/markets');
      setMarkets(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const handleResolve = async (result) => {
    setResolving(true);
    try {
      await api(`/markets/${resolveModal.id}/resolve`, { method: 'POST', body: { result } });
      setResolveModal(null);
      load();
    } catch (e) { alert(e.message); }
    setResolving(false);
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#00b8d4]" /></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-[#848e9c]">{markets.length} mercados</p>
        <button onClick={() => setCreateModal(true)} className="flex items-center gap-2 bg-[#00b8d4] hover:bg-[#00b8d4]/80 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all">
          <Plus className="w-4 h-4" /> Crear Mercado
        </button>
      </div>

      <div className="bg-[#161a1e] border border-[#2b3139] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[#848e9c] text-xs">
                <th className="text-left p-3 font-medium">Pregunta</th>
                <th className="text-left p-3 font-medium">Categoría</th>
                <th className="text-left p-3 font-medium">Estado</th>
                <th className="text-left p-3 font-medium">Tipo</th>
                <th className="text-right p-3 font-medium">Volumen</th>
                <th className="text-right p-3 font-medium">Cierra</th>
                <th className="text-right p-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {markets.map(m => (
                <tr key={m.id} className="border-t border-[#2b3139]/50 hover:bg-[#1e2329] transition-colors">
                  <td className="p-3 text-[#eaecef] max-w-[300px] truncate">{m.question}</td>
                  <td className="p-3 text-[#848e9c] capitalize">{m.category}</td>
                  <td className="p-3"><StatusBadge status={m.status} /></td>
                  <td className="p-3 text-[#848e9c] text-xs">{m.resolution_type || 'auto'}</td>
                  <td className="p-3 text-right text-[#eaecef]">{Math.round(m.total_pool || 0).toLocaleString()}</td>
                  <td className="p-3 text-right text-[#848e9c] text-xs whitespace-nowrap">{new Date(m.closes_at).toLocaleDateString()}</td>
                  <td className="p-3 text-right">
                    {m.status !== 'resolved' && (
                      <button onClick={() => setResolveModal(m)} className="text-xs bg-[#f0b90b]/10 text-[#f0b90b] hover:bg-[#f0b90b]/20 px-3 py-1.5 rounded-lg transition-all">
                        <Gavel className="w-3.5 h-3.5 inline mr-1" />Resolver
                      </button>
                    )}
                    {m.status === 'resolved' && (
                      <span className="text-xs text-[#848e9c]">{m.result === true ? '✅ SÍ' : m.result === false ? '❌ NO' : '—'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolve Modal */}
      <Modal open={!!resolveModal} onClose={() => setResolveModal(null)} title="Resolver Mercado">
        {resolveModal && (
          <div>
            <p className="text-[#eaecef] mb-2">{resolveModal.question}</p>
            <p className="text-sm text-[#848e9c] mb-6">¿Cuál fue el resultado?</p>
            <div className="flex gap-3">
              <button disabled={resolving} onClick={() => handleResolve(true)} className="flex-1 bg-[#2ebd85] hover:bg-[#2ebd85]/80 text-white py-3 rounded-lg font-medium disabled:opacity-50 transition-all">
                {resolving ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : '✅ SÍ gana'}
              </button>
              <button disabled={resolving} onClick={() => handleResolve(false)} className="flex-1 bg-[#f6465d] hover:bg-[#f6465d]/80 text-white py-3 rounded-lg font-medium disabled:opacity-50 transition-all">
                {resolving ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : '❌ NO gana'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Market Modal */}
      <CreateMarketModal open={createModal} onClose={() => setCreateModal(false)} onCreated={() => { setCreateModal(false); load(); }} />
    </div>
  );
}

function CreateMarketModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    question: '', description: '', category: 'other',
    closes_at: '', resolves_at: '', resolution_type: 'manual',
    city: '', metric: 'temperature', operator: '>', threshold: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const body = {
        question: form.question,
        description: form.description || undefined,
        category: form.category,
        closes_at: new Date(form.closes_at).toISOString(),
        resolves_at: new Date(form.resolves_at).toISOString(),
      };
      if (form.resolution_type === 'auto') {
        body.city = form.city;
        body.metric = form.metric;
        body.operator = form.operator;
        body.threshold = parseFloat(form.threshold);
      }
      await api('/markets', { method: 'POST', body });
      onCreated();
    } catch (e) { alert(e.message); }
    setSubmitting(false);
  };

  return (
    <Modal open={open} onClose={onClose} title="Crear Mercado">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs text-[#848e9c] mb-1">Pregunta *</label>
          <input value={form.question} onChange={e => set('question', e.target.value)} required
            className="w-full bg-[#1e2329] border border-[#2b3139] rounded-lg px-3 py-2 text-sm text-[#eaecef] focus:border-[#00b8d4] outline-none" />
        </div>
        <div>
          <label className="block text-xs text-[#848e9c] mb-1">Descripción</label>
          <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={2}
            className="w-full bg-[#1e2329] border border-[#2b3139] rounded-lg px-3 py-2 text-sm text-[#eaecef] focus:border-[#00b8d4] outline-none resize-none" />
        </div>
        <div>
          <label className="block text-xs text-[#848e9c] mb-1">Categoría</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}
            className="w-full bg-[#1e2329] border border-[#2b3139] rounded-lg px-3 py-2 text-sm text-[#eaecef] focus:border-[#00b8d4] outline-none">
            {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#848e9c] mb-1">Cierra *</label>
            <input type="datetime-local" value={form.closes_at} onChange={e => set('closes_at', e.target.value)} required
              className="w-full bg-[#1e2329] border border-[#2b3139] rounded-lg px-3 py-2 text-sm text-[#eaecef] focus:border-[#00b8d4] outline-none" />
          </div>
          <div>
            <label className="block text-xs text-[#848e9c] mb-1">Resuelve *</label>
            <input type="datetime-local" value={form.resolves_at} onChange={e => set('resolves_at', e.target.value)} required
              className="w-full bg-[#1e2329] border border-[#2b3139] rounded-lg px-3 py-2 text-sm text-[#eaecef] focus:border-[#00b8d4] outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#848e9c] mb-1">Tipo de resolución</label>
          <div className="flex gap-4">
            {['manual', 'auto'].map(t => (
              <label key={t} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="resolution_type" value={t} checked={form.resolution_type === t} onChange={() => set('resolution_type', t)}
                  className="accent-[#00b8d4]" />
                <span className="text-sm text-[#eaecef] capitalize">{t === 'manual' ? 'Manual' : 'Automático (clima)'}</span>
              </label>
            ))}
          </div>
        </div>
        {form.resolution_type === 'auto' && (
          <div className="space-y-3 bg-[#1e2329] border border-[#2b3139] rounded-lg p-3">
            <p className="text-xs text-[#00b8d4] font-medium">Configuración clima</p>
            <input placeholder="Ciudad (ej: Buenos Aires)" value={form.city} onChange={e => set('city', e.target.value)}
              className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-lg px-3 py-2 text-sm text-[#eaecef] focus:border-[#00b8d4] outline-none" />
            <div className="grid grid-cols-3 gap-2">
              <select value={form.metric} onChange={e => set('metric', e.target.value)}
                className="bg-[#0b0e11] border border-[#2b3139] rounded-lg px-2 py-2 text-sm text-[#eaecef] outline-none">
                <option value="temperature">Temperatura</option>
                <option value="rain">Lluvia</option>
                <option value="wind">Viento</option>
                <option value="humidity">Humedad</option>
              </select>
              <select value={form.operator} onChange={e => set('operator', e.target.value)}
                className="bg-[#0b0e11] border border-[#2b3139] rounded-lg px-2 py-2 text-sm text-[#eaecef] outline-none">
                <option value=">">&gt;</option>
                <option value="<">&lt;</option>
                <option value=">=">&ge;</option>
                <option value="<=">&le;</option>
              </select>
              <input type="number" step="any" placeholder="Umbral" value={form.threshold} onChange={e => set('threshold', e.target.value)}
                className="bg-[#0b0e11] border border-[#2b3139] rounded-lg px-2 py-2 text-sm text-[#eaecef] outline-none" />
            </div>
          </div>
        )}
        <button type="submit" disabled={submitting}
          className="w-full bg-[#00b8d4] hover:bg-[#00b8d4]/80 text-white py-2.5 rounded-lg font-medium disabled:opacity-50 transition-all">
          {submitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Crear Mercado'}
        </button>
      </form>
    </Modal>
  );
}

// ===================== PROPOSALS TAB =====================
function ProposalsTab() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);

  const load = async () => {
    try {
      const data = await api('/markets/proposals');
      setProposals(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const handleAction = async (id, action) => {
    if (!confirm(`¿${action === 'approve' ? 'Aprobar' : 'Rechazar'} esta propuesta?`)) return;
    setActing(id);
    try {
      await api(`/markets/proposals/${id}/${action}`, { method: 'POST' });
      load();
    } catch (e) { alert(e.message); }
    setActing(null);
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#00b8d4]" /></div>;

  return (
    <div className="space-y-3">
      <p className="text-sm text-[#848e9c] mb-4">{proposals.length} propuestas</p>
      {proposals.length === 0 && <p className="text-center text-[#848e9c] py-8">No hay propuestas</p>}
      {proposals.map(p => (
        <div key={p.id} className="bg-[#161a1e] border border-[#2b3139] rounded-xl p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <StatusBadge status={p.status} />
                <span className="text-xs text-[#848e9c] capitalize">{p.category}</span>
                <span className="text-xs text-[#5e6673]">• {p.closes_in_days}d</span>
              </div>
              <p className="text-[#eaecef] font-medium">{p.question}</p>
              {p.description && <p className="text-sm text-[#848e9c] mt-1">{p.description}</p>}
              <p className="text-xs text-[#5e6673] mt-2">por {p.profiles?.username || 'anónimo'} • {new Date(p.created_at).toLocaleDateString()}</p>
            </div>
            {p.status === 'pending' && (
              <div className="flex gap-2 shrink-0">
                <button disabled={acting === p.id} onClick={() => handleAction(p.id, 'approve')}
                  className="flex items-center gap-1 bg-[#2ebd85]/10 text-[#2ebd85] hover:bg-[#2ebd85]/20 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50">
                  <CheckCircle className="w-3.5 h-3.5" /> Aprobar
                </button>
                <button disabled={acting === p.id} onClick={() => handleAction(p.id, 'reject')}
                  className="flex items-center gap-1 bg-[#f6465d]/10 text-[#f6465d] hover:bg-[#f6465d]/20 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50">
                  <XCircle className="w-3.5 h-3.5" /> Rechazar
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ===================== USERS TAB =====================
function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(null);

  const load = async () => {
    try {
      const data = await api('/admin/users');
      setUsers(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const toggleAdmin = async (id) => {
    if (!confirm('¿Cambiar rol de admin?')) return;
    setToggling(id);
    try {
      await api(`/admin/users/${id}/toggle-admin`, { method: 'POST' });
      load();
    } catch (e) { alert(e.message); }
    setToggling(null);
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#00b8d4]" /></div>;

  return (
    <div>
      <p className="text-sm text-[#848e9c] mb-4">{users.length} usuarios</p>
      <div className="bg-[#161a1e] border border-[#2b3139] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[#848e9c] text-xs">
                <th className="text-left p-3 font-medium">Usuario</th>
                <th className="text-left p-3 font-medium">Email</th>
                <th className="text-right p-3 font-medium">Créditos</th>
                <th className="text-center p-3 font-medium">Admin</th>
                <th className="text-right p-3 font-medium">Registro</th>
                <th className="text-right p-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-t border-[#2b3139]/50 hover:bg-[#1e2329] transition-colors">
                  <td className="p-3 text-[#eaecef] font-medium">{u.username || '—'}</td>
                  <td className="p-3 text-[#848e9c]">{u.email || '—'}</td>
                  <td className="p-3 text-right text-[#eaecef]">{(u.balance_credits || 0).toLocaleString()}</td>
                  <td className="p-3 text-center">
                    {u.is_admin ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[#00b8d4]"><Shield className="w-3 h-3" /> Sí</span>
                    ) : (
                      <span className="text-xs text-[#5e6673]">No</span>
                    )}
                  </td>
                  <td className="p-3 text-right text-[#848e9c] text-xs whitespace-nowrap">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => toggleAdmin(u.id)} disabled={toggling === u.id}
                      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all disabled:opacity-50 ${
                        u.is_admin ? 'bg-[#f6465d]/10 text-[#f6465d] hover:bg-[#f6465d]/20' : 'bg-[#00b8d4]/10 text-[#00b8d4] hover:bg-[#00b8d4]/20'
                      }`}>
                      {toggling === u.id ? <Loader2 className="w-3 h-3 animate-spin" /> : u.is_admin ? 'Quitar Admin' : 'Hacer Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ===================== MAIN =====================
export default function Admin() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('markets');
  const [stats, setStats] = useState({ totalUsers: 0, totalMarkets: 0, activeMarkets: 0, totalVolume: 0 });

  useEffect(() => {
    if (profile && !profile.is_admin) navigate('/');
  }, [profile]);

  useEffect(() => {
    api('/admin/stats').then(setStats).catch(() => {});
  }, []);

  if (!profile?.is_admin) return null;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#00b8d4]/10 flex items-center justify-center">
          <Shield className="w-5 h-5 text-[#00b8d4]" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#eaecef]">Panel de Admin</h1>
          <p className="text-sm text-[#848e9c]">Gestiona mercados, propuestas y usuarios</p>
        </div>
      </div>

      <StatsCards stats={stats} />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-[#161a1e] border border-[#2b3139] rounded-xl p-1 w-fit">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t.id ? 'bg-[#00b8d4]/10 text-[#00b8d4]' : 'text-[#848e9c] hover:text-[#eaecef] hover:bg-[#1e2329]'
              }`}>
              <Icon className="w-4 h-4" />{t.label}
            </button>
          );
        })}
      </div>

      {tab === 'markets' && <MarketsTab />}
      {tab === 'proposals' && <ProposalsTab />}
      {tab === 'users' && <UsersTab />}
    </div>
  );
}
