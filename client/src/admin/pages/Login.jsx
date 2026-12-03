import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, Loading } from '../components/ui';

export default function Login() {
  const { user, checking, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (checking) return <Loading />;
  if (user) return <Navigate to="/admin/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Enter your email and password.'); return; }
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#24130F] px-4 font-sans">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-display text-3xl font-semibold text-white">Panditjiingaya</p>
          <p className="mt-1 text-sm text-white/60">Website administration</p>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-xl bg-white p-7 shadow-2xl" noValidate>
          <div className="mb-2 flex items-center gap-2 text-stone-900"><Lock className="h-4 w-4 text-saffron" /><h1 className="font-sans text-lg font-semibold">Sign in</h1></div>
          <Input label="Email" type="email" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Password" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
          <Button type="submit" className="w-full" loading={busy}>Sign in</Button>
        </form>
        <p className="mt-6 text-center text-xs text-white/40">Authorised staff only.</p>
      </div>
    </div>
  );
}
