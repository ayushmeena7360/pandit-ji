import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../lib/format';
import { Badge, Button, Card, ErrorBox, Input, Loading, Modal, PageHeader, Select, Toggle, useConfirm } from '../components/ui';

const BLANK = { name: '', email: '', password: '', role: 'editor' };

export default function Users() {
  const { data, loading, error, reload } = useFetch('/admin/users', { cacheable: false });
  const { user: me } = useAuth();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  const create = async () => {
    setBusy(true);
    setErrors({});
    try {
      await api.post('/admin/users', form);
      toast.success('User created');
      setForm(null);
      reload();
    } catch (err) { setErrors(err.fieldErrors || {}); toast.error(err.message); } finally { setBusy(false); }
  };

  const update = async (u, patch) => {
    try { await api.put(`/admin/users/${u.id}`, patch); toast.success('User updated'); reload(); } catch (err) { toast.error(err.message); }
  };

  const remove = async (u) => {
    if (!(await confirm({ title: 'Delete user?', message: `${u.name} (${u.email}) will no longer be able to sign in.`, confirmLabel: 'Delete', tone: 'danger' }))) return;
    try { await api.del(`/admin/users/${u.id}`); toast.success('User deleted'); reload(); } catch (err) { toast.error(err.message); }
  };

  return (
    <>
      <PageHeader title="Users" description="Admins can manage everything. Editors can manage content, enquiries and bookings but not settings or users."
        actions={<Button icon={Plus} onClick={() => { setErrors({}); setForm({ ...BLANK }); }}>Add user</Button>} />
      <Card bodyClass="p-0">
        {loading ? <Loading /> : error ? <div className="p-4"><ErrorBox error={error} onRetry={reload} /></div> : (
          <ul className="divide-y divide-stone-100">
            {data.map((u) => (
              <li key={u.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-stone-900">{u.name} {String(u.id) === String(me.id) && <Badge tone="blue">You</Badge>}</p>
                  <p className="text-sm text-stone-500">{u.email} · last sign-in {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'never'}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <Select aria-label="Role" value={u.role} onChange={(e) => update(u, { role: e.target.value })} className="w-32">
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                  </Select>
                  <Toggle checked={u.active} onChange={(v) => update(u, { active: v })} label="Active" disabled={String(u.id) === String(me.id)} />
                  <Button variant="danger-ghost" size="icon" onClick={() => remove(u)} disabled={String(u.id) === String(me.id)} aria-label="Delete user"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Modal open={Boolean(form)} onClose={() => setForm(null)} title="Add user" size="sm"
        footer={<><Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button><Button onClick={create} loading={busy}>Create user</Button></>}>
        {form && (
          <div className="space-y-4">
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} required />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} required />
            <Input label="Temporary password" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} hint="At least 10 characters. Ask the user to change it after signing in." required />
            <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </Select>
          </div>
        )}
      </Modal>
    </>
  );
}
