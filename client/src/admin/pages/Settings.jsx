import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch, clearFetchCache } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { waLink } from '../../lib/whatsapp';
import SchemaForm from '../components/SchemaForm';
import { Button, ErrorBox, Loading, PageHeader } from '../components/ui';

const GROUPS = [
  {
    title: 'Brand',
    fields: [
      { name: 'siteName', label: 'Website name', required: true },
      { name: 'tagline', label: 'Tagline' },
      { name: 'logo', label: 'Logo', type: 'image', folder: 'logo', variant: 'logo', aspect: 'aspect-square', hint: 'Square PNG with transparent background works best.' },
      { name: 'favicon', label: 'Favicon', type: 'image', folder: 'favicon', variant: 'favicon', aspect: 'aspect-square', hint: 'Converted to a 256×256 PNG on upload.' },
    ],
  },
  {
    title: 'Contact information',
    description: 'Used in the header, footer, contact page and WhatsApp buttons.',
    fields: [
      { name: 'contact.phone', label: 'Phone number', type: 'tel' },
      { name: 'contact.alternatePhone', label: 'Alternate phone (optional)', type: 'tel' },
      { name: 'contact.whatsapp', label: 'WhatsApp number', type: 'tel', hint: 'Include the country code, e.g. 919576015726. A 10-digit number is treated as Indian (+91).' },
      { name: 'contact.email', label: 'Email address', type: 'email' },
      { name: 'contact.whatsappMessage', label: 'Default WhatsApp message', type: 'textarea', rows: 2, hint: 'Prefilled when visitors tap a WhatsApp button.' },
      { name: 'contact.address', label: 'Business address', type: 'textarea', rows: 2 },
      { name: 'contact.mapQuery', label: 'Google Maps location', hint: 'Place name or address to show on the contact page map. Leave blank to hide the map.' },
      { name: 'contact.hours', label: 'Opening hours (optional)' },
    ],
  },
  {
    title: 'Social media links',
    description: 'Only filled-in links are shown in the footer.',
    fields: [
      { name: 'social.facebook', label: 'Facebook', type: 'url', placeholder: 'https://facebook.com/…' },
      { name: 'social.instagram', label: 'Instagram', type: 'url', placeholder: 'https://instagram.com/…' },
      { name: 'social.youtube', label: 'YouTube', type: 'url', placeholder: 'https://youtube.com/…' },
      { name: 'social.x', label: 'X (Twitter)', type: 'url', placeholder: 'https://x.com/…' },
      { name: 'social.linkedin', label: 'LinkedIn', type: 'url', placeholder: 'https://linkedin.com/…' },
    ],
  },
  {
    title: 'Closing call-to-action',
    description: 'The band shown above the footer on most pages.',
    fields: [
      { name: 'cta.eyebrow', label: 'Small heading' },
      { name: 'cta.buttonLabel', label: 'Button text' },
      { name: 'cta.heading', label: 'Heading', full: true },
      { name: 'cta.text', label: 'Text', type: 'textarea', rows: 2 },
    ],
  },
  {
    title: 'Footer',
    fields: [
      { name: 'footer.about', label: 'About text', type: 'textarea', rows: 3 },
      { name: 'footer.copyright', label: 'Copyright line', hint: '{year} is replaced with the current year.', full: true },
    ],
  },
  {
    title: 'Default SEO',
    description: 'Used for the homepage and any page without its own SEO settings.',
    fields: [
      { name: 'seo.title', label: 'Site title', full: true, max: 160 },
      { name: 'seo.description', label: 'Meta description', type: 'textarea', rows: 2, max: 320 },
      { name: 'seo.keywords', label: 'Keywords', full: true, hint: 'Comma-separated.' },
      { name: 'seo.ogImage', label: 'Default sharing image', type: 'image', folder: 'seo' },
    ],
  },
];

export default function Settings() {
  const { data, loading, error, reload } = useFetch('/admin/settings', { cacheable: false });
  const { isAdmin } = useAuth();
  const [value, setValue] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => { if (data) setValue(data); }, [data]);
  if (loading || !value) return error ? <ErrorBox error={error} onRetry={reload} /> : <Loading />;

  const save = async () => {
    setSaving(true);
    setErrors({});
    try {
      const { siteName, tagline, logo, favicon, contact, social, cta, footer, seo } = value;
      const saved = await api.put('/admin/settings', { siteName, tagline, logo, favicon, contact, social, cta, footer, seo });
      setValue(saved);
      clearFetchCache();
      toast.success('Settings saved');
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const testWa = waLink(value.contact?.whatsapp, value.contact?.whatsappMessage);
  return (
    <div className="pb-6">
      <PageHeader
        title="Settings"
        description={isAdmin ? 'Website name, logo, contact details, social links, footer and SEO.' : 'Only administrators can change settings.'}
        actions={isAdmin && <Button icon={Save} loading={saving} onClick={save}>Save settings</Button>}
      />
      <fieldset disabled={!isAdmin}>
        <SchemaForm groups={GROUPS} value={value} onChange={setValue} errors={errors} />
      </fieldset>
      {testWa && <p className="mt-4 text-sm text-stone-500">Test WhatsApp link: <a className="break-all text-maroon underline" href={testWa} target="_blank" rel="noopener noreferrer">{testWa}</a></p>}
      {isAdmin && <div className="mt-6 flex justify-end"><Button icon={Save} loading={saving} onClick={save}>Save settings</Button></div>}
    </div>
  );
}
