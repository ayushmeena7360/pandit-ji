import { useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button, Card, Input, PageHeader } from '../components/ui';

export default function Account() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.newPassword.length < 10) errs.newPassword = 'Use at least 10 characters';
    if (form.newPassword !== form.confirm) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await api.post('/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message);
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="My account" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Profile">
          <dl className="space-y-3 text-sm">
            <div><dt className="text-stone-500">Name</dt><dd className="font-medium">{user.name}</dd></div>
            <div><dt className="text-stone-500">Email</dt><dd className="font-medium">{user.email}</dd></div>
            <div><dt className="text-stone-500">Role</dt><dd className="font-medium capitalize">{user.role}</dd></div>
          </dl>
        </Card>
        <Card title="Change password">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Input label="Current password" type="password" autoComplete="current-password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} error={errors.currentPassword} required />
            <Input label="New password" type="password" autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} error={errors.newPassword} hint="At least 10 characters." required />
            <Input label="Confirm new password" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} error={errors.confirm} required />
            <Button type="submit" loading={busy}>Update password</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
