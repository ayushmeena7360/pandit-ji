import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { api } from '../lib/api';
import { useSite } from '../context/SiteContext';
import FormField, { Honeypot } from './FormField';
import { Spinner } from './States';

const EMPTY = { name: '', phone: '', email: '', service: '', message: '', website: '' };

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name';
  const digits = v.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) e.phone = 'Enter a valid phone number';
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Enter a valid email address';
  if (v.message.trim() && v.message.trim().length < 5) e.message = 'Please write a short message';
  return e;
}

export default function EnquiryForm({ successMessage, sourcePage = 'contact' }) {
  const { services } = useSite();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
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
    if (Object.keys(errs).length) return;
    setStatus('sending');
    setServerMsg('');
    try {
      const res = await api.post('/enquiries', { ...values, sourcePage });
      setServerMsg(successMessage || res.message);
      setStatus('sent');
      setValues(EMPTY);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setServerMsg(err.message);
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div ref={doneRef} className="flex flex-col items-start gap-4 border border-emerald-200 bg-emerald-50/60 p-8" role="status">
        <CheckCircle2 className="h-8 w-8 text-emerald-700" />
        <p className="font-display text-2xl text-ink">Enquiry received</p>
        <p className="text-ink-soft">{serverMsg}</p>
        <button type="button" className="link-underline" onClick={() => setStatus('idle')}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot value={values.website} onChange={set('website')} />
      <FormField label="Your name" required value={values.name} onChange={set('name')} error={errors.name} autoComplete="name" maxLength={100} />
      <FormField label="Phone number" required type="tel" inputMode="tel" value={values.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" maxLength={20} />
      <FormField label="Email" type="email" value={values.email} onChange={set('email')} error={errors.email} autoComplete="email" maxLength={120} />
      <FormField label="Service interested in" as="select" value={values.service} onChange={set('service')} error={errors.service}>
        <option value="">Select a service (optional)</option>
        {services.map((s) => <option key={s._id} value={s.title}>{s.title}</option>)}
        <option value="Other">Other</option>
      </FormField>
      <FormField label="Message" as="textarea" className="sm:col-span-2" value={values.message} onChange={set('message')} error={errors.message} maxLength={3000} rows={5} />
      {status === 'error' && serverMsg && <p className="text-sm text-red-700 sm:col-span-2" role="alert">{serverMsg}</p>}
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full sm:w-auto" disabled={status === 'sending'}>
          {status === 'sending' ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
          {status === 'sending' ? 'Sending…' : 'Send enquiry'}
        </button>
      </div>
    </form>
  );
}
