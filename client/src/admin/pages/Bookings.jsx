import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Ban, CalendarCheck, CheckCheck, Mail, Phone, Trash2, XCircle } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatDateTime, formatTime, telHref, timeAgo, toInputDate } from '../../lib/format';
import { waLink } from '../../lib/whatsapp';
import { WhatsAppIcon } from '../../components/Icons';
import {
  BOOKING_STATUS, Button, ButtonLink, Card, EmptyState, ErrorBox, Input, Loading, Modal, PageHeader, Pagination, SearchInput, StatusBadge, Textarea, useConfirm,
} from '../components/ui';
import { StatusTabs } from './Enquiries';

function whatsappMessage(b) {
  const when = `${formatDate(b.preferredDate)}${b.preferredTime ? ` at ${formatTime(b.preferredTime)}` : ''}`;
  if (b.status === 'confirmed') return `Namaste ${b.name} ji, your booking (${b.reference}) for ${b.serviceTitle} on ${when} is confirmed. – Panditjiingaya`;
  if (b.status === 'rejected') return `Namaste ${b.name} ji, regarding your booking request (${b.reference}) for ${b.serviceTitle}: unfortunately we are unable to confirm ${when}. Please let us know another suitable date.`;
  return `Namaste ${b.name} ji, we have received your booking request (${b.reference}) for ${b.serviceTitle} on ${when}. `;
}

function BookingDetail({ id, onClose, onChanged, onDeleted }) {
  const { data, loading, error, setData } = useFetch(id ? `/admin/bookings/${id}` : null, { cacheable: false });
  const [note, setNote] = useState('');
  const [schedule, setSchedule] = useState({ preferredDate: '', preferredTime: '' });
  const [busy, setBusy] = useState('');
  const toast = useToast();
  const confirm = useConfirm();

  useEffect(() => { if (data) setSchedule({ preferredDate: toInputDate(data.preferredDate), preferredTime: data.preferredTime || '' }); }, [data]);

  const patch = async (body, label) => {
    setBusy(label);
    try {
      const updated = await api.patch(`/admin/bookings/${id}`, body);
      setData(updated);
      onChanged(updated);
      toast.success('Booking updated');
    } catch (err) { toast.error(err.message); } finally { setBusy(''); }
  };

  const setStatus = async (status) => {
    if (status === 'rejected' && !(await confirm({ title: 'Reject this booking request?', message: 'The customer is not notified automatically – use WhatsApp or call to inform them.', confirmLabel: 'Reject', tone: 'danger' }))) return;
    patch({ status }, status);
  };

  const addNote = async () => {
    if (!note.trim()) return;
    setBusy('note');
    try {
      const updated = await api.post(`/admin/bookings/${id}/notes`, { text: note });
      setData(updated);
      setNote('');
    } catch (err) { toast.error(err.message); } finally { setBusy(''); }
  };

  const remove = async () => {
    if (!(await confirm({ title: 'Delete booking?', message: 'This booking request and its notes will be permanently removed.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    try { await api.del(`/admin/bookings/${id}`); toast.success('Booking deleted'); onDeleted(id); } catch (err) { toast.error(err.message); }
  };

  return (
    <Modal open={Boolean(id)} onClose={onClose} title={data ? `Booking ${data.reference}` : 'Booking'} size="lg"
      footer={data && (<><Button variant="danger-ghost" icon={Trash2} onClick={remove} className="mr-auto">Delete</Button><Button variant="secondary" onClick={onClose}>Close</Button></>)}>
      {loading ? <Loading /> : error ? <ErrorBox error={error} /> : data && (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-stone-900">{data.serviceTitle}</p>
                <p className="text-sm text-stone-500">Requested {formatDateTime(data.createdAt)}</p>
              </div>
              <StatusBadge status={data.status} map={BOOKING_STATUS} />
            </div>
            {data.status === 'pending' && <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">Awaiting confirmation. The customer has been told this is a request, not a confirmed appointment.</p>}
            <dl className="grid gap-4 rounded-lg bg-stone-50 p-4 text-sm sm:grid-cols-2">
              <div><dt className="text-stone-500">Customer</dt><dd className="font-medium">{data.name}</dd></div>
              <div><dt className="text-stone-500">Phone</dt><dd className="font-medium">{data.phone}</dd></div>
              <div><dt className="text-stone-500">Email</dt><dd className="break-all font-medium">{data.email || '—'}</dd></div>
              <div><dt className="text-stone-500">Number of people</dt><dd className="font-medium">{data.people || '—'}</dd></div>
              <div><dt className="text-stone-500">Preferred date</dt><dd className="font-medium">{formatDate(data.preferredDate, { weekday: 'short' })}</dd></div>
              <div><dt className="text-stone-500">Preferred time</dt><dd className="font-medium">{formatTime(data.preferredTime) || 'Flexible'}</dd></div>
              <div className="sm:col-span-2"><dt className="text-stone-500">Location</dt><dd className="font-medium">{data.location || '—'}</dd></div>
              <div className="sm:col-span-2"><dt className="text-stone-500">Additional requirements</dt><dd className="mt-1 whitespace-pre-wrap">{data.requirements || '—'}</dd></div>
            </dl>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={waLink(data.phone, whatsappMessage(data))} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="sm" icon={WhatsAppIcon}>WhatsApp customer</ButtonLink>
              <ButtonLink href={telHref(data.phone)} variant="secondary" size="sm" icon={Phone}>Call</ButtonLink>
              {data.email && <ButtonLink href={`mailto:${data.email}?subject=${encodeURIComponent(`Your booking ${data.reference}`)}`} variant="secondary" size="sm" icon={Mail}>Email</ButtonLink>}
            </div>
          </div>

          <div className="space-y-5">
            <Card title="Update status" bodyClass="p-4">
              <div className="grid grid-cols-2 gap-2">
                <Button variant="whatsapp" size="sm" icon={CalendarCheck} loading={busy === 'confirmed'} disabled={data.status === 'confirmed'} onClick={() => setStatus('confirmed')}>Confirm</Button>
                <Button variant="danger" size="sm" icon={XCircle} loading={busy === 'rejected'} disabled={data.status === 'rejected'} onClick={() => setStatus('rejected')}>Reject</Button>
                <Button variant="secondary" size="sm" icon={CheckCheck} loading={busy === 'completed'} disabled={data.status === 'completed'} onClick={() => setStatus('completed')}>Completed</Button>
                <Button variant="secondary" size="sm" icon={Ban} loading={busy === 'cancelled'} disabled={data.status === 'cancelled'} onClick={() => setStatus('cancelled')}>Cancelled</Button>
              </div>
              {data.status !== 'pending' && <button type="button" className="mt-3 text-xs text-stone-500 underline" onClick={() => setStatus('pending')}>Move back to pending</button>}
            </Card>
            <Card title="Reschedule" bodyClass="p-4">
              <div className="grid grid-cols-2 gap-3">
                <Input label="Date" type="date" value={schedule.preferredDate} onChange={(e) => setSchedule({ ...schedule, preferredDate: e.target.value })} />
                <Input label="Time" type="time" value={schedule.preferredTime} onChange={(e) => setSchedule({ ...schedule, preferredTime: e.target.value })} />
              </div>
              <Button variant="secondary" size="sm" className="mt-3" loading={busy === 'schedule'} onClick={() => patch(schedule, 'schedule')}>Save date &amp; time</Button>
            </Card>
            <Card title="Internal notes" bodyClass="p-4">
              <ol className="max-h-56 space-y-3 overflow-y-auto">
                {data.internalNotes.length === 0 && <li className="text-sm text-stone-500">No notes yet.</li>}
                {[...data.internalNotes].reverse().map((n) => (
                  <li key={n._id} className="text-sm">
                    <p className="whitespace-pre-wrap text-stone-800">{n.text}</p>
                    <p className="text-xs text-stone-400">{n.by || 'Admin'} · {formatDateTime(n.createdAt)}</p>
                  </li>
                ))}
              </ol>
              <Textarea className="mt-4" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note (only visible to admins)" maxLength={2000} />
              <Button size="sm" className="mt-2" loading={busy === 'note'} disabled={!note.trim()} onClick={addNote}>Add note</Button>
            </Card>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function Bookings() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const q = params.get('q') || '';
  const page = Number(params.get('page')) || 1;
  const openId = params.get('open');
  const { data, loading, error, reload } = useFetch(`/admin/bookings?page=${page}&status=${status}&q=${encodeURIComponent(q)}`, { cacheable: false });

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader title="Bookings" description="Booking requests from the website. A request is only an appointment once you confirm it." />
      <Card bodyClass="p-0">
        <div className="flex flex-col gap-3 border-b border-stone-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <StatusTabs map={BOOKING_STATUS} counts={data?.counts} value={status} onChange={(s) => update({ status: s, page: '' })} />
          <SearchInput value={q} onChange={(v) => update({ q: v, page: '' })} placeholder="Search name, phone, reference…" className="lg:w-72" />
        </div>
        {loading && !data ? <Loading /> : error ? <div className="p-4"><ErrorBox error={error} onRetry={reload} /></div> : data.items.length === 0 ? (
          <EmptyState title="No booking requests found" text={q || status ? 'Try a different filter.' : 'Booking requests from the website will appear here.'} />
        ) : (
          <>
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="border-b border-stone-100 bg-stone-50/60 text-xs uppercase tracking-wide text-stone-500">
                <tr><th className="px-5 py-3 font-medium">Customer</th><th className="px-3 py-3 font-medium">Service</th><th className="px-3 py-3 font-medium">Preferred</th><th className="px-3 py-3 font-medium">Status</th><th className="px-5 py-3 text-right font-medium">Requested</th></tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.items.map((b) => (
                  <tr key={b._id} onClick={() => update({ open: b._id })} className="cursor-pointer hover:bg-stone-50">
                    <td className="px-5 py-3"><p className="font-medium text-stone-900">{b.name}</p><p className="text-stone-500">{b.phone} · {b.reference}</p></td>
                    <td className="px-3 py-3 text-stone-700">{b.serviceTitle}{b.people ? <span className="text-stone-400"> · {b.people} people</span> : null}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-stone-700">{formatDate(b.preferredDate)}{b.preferredTime ? <span className="block text-stone-500">{formatTime(b.preferredTime)}</span> : null}</td>
                    <td className="px-3 py-3"><StatusBadge status={b.status} map={BOOKING_STATUS} /></td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-stone-500">{timeAgo(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-stone-100 md:hidden">
              {data.items.map((b) => (
                <li key={b._id}>
                  <button type="button" onClick={() => update({ open: b._id })} className="w-full px-4 py-3.5 text-left hover:bg-stone-50">
                    <div className="flex items-center justify-between gap-3"><p className="font-medium text-stone-900">{b.name}</p><StatusBadge status={b.status} map={BOOKING_STATUS} /></div>
                    <p className="text-sm text-stone-700">{b.serviceTitle}</p>
                    <p className="text-sm text-stone-500">{formatDate(b.preferredDate)}{b.preferredTime ? `, ${formatTime(b.preferredTime)}` : ''} · {b.phone}</p>
                  </button>
                </li>
              ))}
            </ul>
            <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(p) => update({ page: String(p) })} />
          </>
        )}
      </Card>
      <BookingDetail id={openId} onClose={() => update({ open: '' })} onChanged={() => reload()} onDeleted={() => { update({ open: '' }); reload(); }} />
    </>
  );
}
