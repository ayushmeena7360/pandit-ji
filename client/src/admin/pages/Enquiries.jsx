import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Phone, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, telHref, timeAgo } from '../../lib/format';
import { waLink } from '../../lib/whatsapp';
import { WhatsAppIcon } from '../../components/Icons';
import {
  Button, ButtonLink, Card, cx, EmptyState, ENQUIRY_STATUS, ErrorBox, Loading, Modal, PageHeader, Pagination, SearchInput, Select, StatusBadge, Textarea, useConfirm,
} from '../components/ui';

export function StatusTabs({ map, counts = {}, value, onChange }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabs = [['', 'All', total], ...Object.entries(map).map(([k, v]) => [k, v.label, counts[k] || 0])];
  return (
    <div className="scrollbar-thin -mx-1 flex gap-1 overflow-x-auto px-1">
      {tabs.map(([k, label, n]) => (
        <button key={k || 'all'} type="button" onClick={() => onChange(k)}
          className={cx('flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm transition', value === k ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100')}>
          {label}<span className={cx('rounded-full px-1.5 text-xs tabular-nums', value === k ? 'bg-white/20' : 'bg-stone-100 text-stone-500')}>{n}</span>
        </button>
      ))}
    </div>
  );
}

function EnquiryDetail({ id, onClose, onChanged, onDeleted }) {
  const { data, loading, error } = useFetch(id ? `/admin/enquiries/${id}` : null, { cacheable: false });
  const [form, setForm] = useState({ status: 'new', notes: '' });
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  useEffect(() => { if (data) setForm({ status: data.status, notes: data.notes || '' }); }, [data]);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api.patch(`/admin/enquiries/${id}`, form);
      toast.success('Enquiry updated');
      onChanged(updated);
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const remove = async () => {
    if (!(await confirm({ title: 'Delete enquiry?', message: 'This enquiry will be permanently removed.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    try { await api.del(`/admin/enquiries/${id}`); toast.success('Enquiry deleted'); onDeleted(id); } catch (err) { toast.error(err.message); }
  };

  const wa = data && waLink(data.phone, `Namaste ${data.name} ji, this is regarding your enquiry${data.service ? ` about ${data.service}` : ''} on our website.`);

  return (
    <Modal open={Boolean(id)} onClose={onClose} title="Enquiry details"
      footer={data && (
        <>
          <Button variant="danger-ghost" icon={Trash2} onClick={remove} className="mr-auto">Delete</Button>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button onClick={save} loading={saving}>Save changes</Button>
        </>
      )}>
      {loading ? <Loading /> : error ? <ErrorBox error={error} /> : data && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-stone-900">{data.name}</p>
              <p className="text-sm text-stone-500">Received {formatDateTime(data.createdAt)}{data.sourcePage ? ` · from ${data.sourcePage} page` : ''}</p>
            </div>
            <StatusBadge status={data.status} map={ENQUIRY_STATUS} />
          </div>
          <dl className="grid gap-4 rounded-lg bg-stone-50 p-4 text-sm sm:grid-cols-2">
            <div><dt className="text-stone-500">Phone</dt><dd className="font-medium">{data.phone}</dd></div>
            <div><dt className="text-stone-500">Email</dt><dd className="break-all font-medium">{data.email || '—'}</dd></div>
            <div className="sm:col-span-2"><dt className="text-stone-500">Service interested in</dt><dd className="font-medium">{data.service || '—'}</dd></div>
            <div className="sm:col-span-2"><dt className="text-stone-500">Message</dt><dd className="mt-1 whitespace-pre-wrap">{data.message || '—'}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-2">
            {wa && <ButtonLink href={wa} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="sm" icon={WhatsAppIcon}>WhatsApp</ButtonLink>}
            <ButtonLink href={telHref(data.phone)} variant="secondary" size="sm" icon={Phone}>Call</ButtonLink>
            {data.email && <ButtonLink href={`mailto:${data.email}`} variant="secondary" size="sm" icon={Mail}>Email</ButtonLink>}
          </div>
          <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {Object.entries(ENQUIRY_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </Select>
            <Textarea label="Internal notes" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} hint="Only visible to admins." maxLength={3000} />
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function Enquiries() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const q = params.get('q') || '';
  const page = Number(params.get('page')) || 1;
  const openId = params.get('open');
  const url = `/admin/enquiries?page=${page}&status=${status}&q=${encodeURIComponent(q)}`;
  const { data, loading, error, reload, setData } = useFetch(url, { cacheable: false });

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader title="Enquiries" description="Messages sent through the website contact form." />
      <Card bodyClass="p-0">
        <div className="flex flex-col gap-3 border-b border-stone-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <StatusTabs map={ENQUIRY_STATUS} counts={data?.counts} value={status} onChange={(s) => update({ status: s, page: '' })} />
          <SearchInput value={q} onChange={(v) => update({ q: v, page: '' })} placeholder="Search name, phone, service…" className="lg:w-72" />
        </div>
        {loading && !data ? <Loading /> : error ? <div className="p-4"><ErrorBox error={error} onRetry={reload} /></div> : data.items.length === 0 ? (
          <EmptyState title="No enquiries found" text={q || status ? 'Try a different filter.' : 'Contact form submissions will appear here.'} />
        ) : (
          <>
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="border-b border-stone-100 bg-stone-50/60 text-xs uppercase tracking-wide text-stone-500">
                <tr><th className="px-5 py-3 font-medium">Customer</th><th className="px-3 py-3 font-medium">Service</th><th className="px-3 py-3 font-medium">Message</th><th className="px-3 py-3 font-medium">Status</th><th className="px-5 py-3 text-right font-medium">Received</th></tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.items.map((e) => (
                  <tr key={e._id} onClick={() => update({ open: e._id })} className="cursor-pointer hover:bg-stone-50">
                    <td className="px-5 py-3"><p className="font-medium text-stone-900">{e.name}</p><p className="text-stone-500">{e.phone}{e.email ? ` · ${e.email}` : ''}</p></td>
                    <td className="px-3 py-3 text-stone-700">{e.service || '—'}</td>
                    <td className="max-w-xs px-3 py-3"><p className="line-clamp-2 text-stone-600">{e.message || '—'}</p></td>
                    <td className="px-3 py-3"><StatusBadge status={e.status} map={ENQUIRY_STATUS} /></td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-stone-500">{timeAgo(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-stone-100 md:hidden">
              {data.items.map((e) => (
                <li key={e._id}>
                  <button type="button" onClick={() => update({ open: e._id })} className="w-full px-4 py-3.5 text-left hover:bg-stone-50">
                    <div className="flex items-center justify-between gap-3"><p className="font-medium text-stone-900">{e.name}</p><StatusBadge status={e.status} map={ENQUIRY_STATUS} /></div>
                    <p className="text-sm text-stone-500">{e.phone} · {timeAgo(e.createdAt)}</p>
                    {(e.service || e.message) && <p className="mt-1 line-clamp-2 text-sm text-stone-600">{[e.service, e.message].filter(Boolean).join(' — ')}</p>}
                  </button>
                </li>
              ))}
            </ul>
            <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(p) => update({ page: String(p) })} />
          </>
        )}
      </Card>
      <EnquiryDetail
        id={openId}
        onClose={() => update({ open: '' })}
        onChanged={(u) => { setData((d) => ({ ...d, items: d.items.map((x) => (x._id === u._id ? u : x)) })); reload(); }}
        onDeleted={() => { update({ open: '' }); reload(); }}
      />
    </>
  );
}
