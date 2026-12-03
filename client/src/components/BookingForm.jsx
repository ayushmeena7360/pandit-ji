import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarCheck, CheckCircle2, Info } from 'lucide-react';
import { api } from '../lib/api';
import { useSite } from '../context/SiteContext';
import { waLink } from '../lib/whatsapp';
import FormField, { Honeypot } from './FormField';
import { Spinner } from './States';
import { WhatsAppIcon } from './Icons';

const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name';
  const digits = v.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) e.phone = 'Enter a valid phone number';
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Enter a valid email address';
  if (!v.service) e.service = 'Please choose a service';
  if (!v.preferredDate) e.preferredDate = 'Choose a date';
  else if (v.preferredDate < todayISO()) e.preferredDate = 'Preferred date cannot be in the past';
  if (v.people && (Number(v.people) < 1 || Number(v.people) > 1000)) e.people = 'Enter a number between 1 and 1000';
  return e;
}

/** Booking request form. Requests are stored as "pending" until the admin confirms them. */
export default function BookingForm({ defaultServiceId = '', notice, successMessage, compact = false }) {
  const { services, settings } = useSite();
  const initial = useMemo(() => ({
    name: '', phone: '', email: '', service: defaultServiceId, preferredDate: '', preferredTime: '', people: '', location: '', requirements: '', website: '',
  }), [defaultServiceId]);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [serverMsg, setServerMsg] = useState('');
  const doneRef = useRef(null);
  useEffect(() => {
    if (status === 'sent') doneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [status]);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    setStatus('sending');
    setServerMsg('');
    try {
      const res = await api.post('/bookings', values);
      setResult({ ...res, serviceTitle: services.find((s) => s._id === values.service)?.title, date: values.preferredDate });
      setStatus('sent');
      setValues(initial);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setServerMsg(err.message);
      setStatus('error');
    }
  }

  if (status === 'sent' && result) {
    const msg = `Namaste Pandit Ji, I have submitted a booking request (${result.reference}) for ${result.serviceTitle} on ${result.date}. Please confirm.`;
    const wa = waLink(settings.contact?.whatsappNumber || settings.contact?.whatsapp, msg);
    return (
      <div ref={doneRef} className="border border-gold/40 bg-white p-7 sm:p-9" role="status">
        <CheckCircle2 className="h-9 w-9 text-emerald-700" />
        <p className="mt-4 font-display text-[1.9rem] leading-tight text-ink">Booking request received</p>
        <p className="mt-2 text-sm text-ink-muted">Reference <span className="font-semibold tracking-wide text-ink">{result.reference}</span></p>
        <p className="mt-4 text-ink-soft">{successMessage || result.message}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" />Send reference on WhatsApp</a>}
          <button type="button" className="btn-outline" onClick={() => { setStatus('idle'); setResult(null); }}>New request</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative">
      <Honeypot value={values.website} onChange={set('website')} />
      {notice && (
        <p className="mb-6 flex gap-3 border-l-2 border-saffron bg-saffron-50 px-4 py-3 text-sm text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-saffron-600" />{notice}
        </p>
      )}
      <div className={`grid gap-5 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <FormField label="Religious service" as="select" required className={compact ? '' : 'sm:col-span-2'} value={values.service} onChange={set('service')} error={errors.service}>
          <option value="">Choose a service</option>
          {services.map((s) => <option key={s._id} value={s._id}>{s.title}</option>)}
        </FormField>
        <FormField label="Preferred date" type="date" required min={todayISO()} value={values.preferredDate} onChange={set('preferredDate')} error={errors.preferredDate} />
        <FormField label="Preferred time" type="time" value={values.preferredTime} onChange={set('preferredTime')} error={errors.preferredTime} hint="Optional" />
        <FormField label="Your name" required value={values.name} onChange={set('name')} error={errors.name} autoComplete="name" maxLength={100} />
        <FormField label="Phone / WhatsApp number" required type="tel" inputMode="tel" value={values.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" maxLength={20} />
        <FormField label="Email" type="email" value={values.email} onChange={set('email')} error={errors.email} autoComplete="email" maxLength={120} hint="Optional" />
        <FormField label="Number of people" type="number" min={1} max={1000} inputMode="numeric" value={values.people} onChange={set('people')} error={errors.people} hint="If relevant" />
        <FormField label="Ritual location" className={compact ? '' : 'sm:col-span-2'} value={values.location} onChange={set('location')} error={errors.location} maxLength={200} placeholder="e.g. Vishnupad, Gaya Ji – or your city / address" />
        <FormField label="Additional requirements" as="textarea" className={compact ? '' : 'sm:col-span-2'} rows={4} value={values.requirements} onChange={set('requirements')} error={errors.requirements} maxLength={3000} placeholder="Names for sankalp, gotra, arrangements needed, travel details…" />
      </div>
      {status === 'error' && serverMsg && <p className="mt-4 text-sm text-red-700" role="alert">{serverMsg}</p>}
      <button type="submit" className="btn-primary mt-7 w-full sm:w-auto" disabled={status === 'sending'}>
        {status === 'sending' ? <Spinner className="h-4 w-4" /> : <CalendarCheck className="h-4 w-4" />}
        {status === 'sending' ? 'Sending request…' : 'Send booking request'}
      </button>
    </form>
  );
}
