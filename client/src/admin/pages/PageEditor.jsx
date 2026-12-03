import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Save } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch, clearFetchCache } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { PAGE_META, PAGE_SCHEMAS } from '../pageSchemas';
import SchemaForm from '../components/SchemaForm';
import { Button, ButtonLink, ErrorBox, Loading, PageHeader } from '../components/ui';

export default function PageEditor() {
  const { key } = useParams();
  const { data, loading, error, reload } = useFetch(`/admin/pages/${key}`, { cacheable: false });
  const [value, setValue] = useState(null);
  const [baseline, setBaseline] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const toast = useToast();

  useEffect(() => { if (data) { setValue(data); setBaseline(data); setDirty(false); } }, [data]);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const schema = PAGE_SCHEMAS[key];
  if (!schema) return <ErrorBox error={{ message: 'Unknown page.' }} />;
  if (loading || !value) return error ? <ErrorBox error={error} onRetry={reload} /> : <Loading />;

  const save = async () => {
    setSaving(true);
    setErrors({});
    try {
      const saved = await api.put(`/admin/pages/${key}`, { title: value.title || '', content: value.content || {}, seo: value.seo || {} });
      setValue(saved);
      setBaseline(saved);
      setDirty(false);
      clearFetchCache();
      toast.success('Page saved – changes are live on the website');
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const meta = PAGE_META[key];
  return (
    <div className="pb-20">
      <Link to="/admin/pages" className="mb-3 inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-800"><ArrowLeft className="h-4 w-4" />All pages</Link>
      <PageHeader
        title={`Edit: ${meta?.label || key}`}
        description="Changes are published as soon as you save."
        actions={(
          <>
            <ButtonLink href={meta?.path} target="_blank" rel="noopener noreferrer" icon={ExternalLink}>View page</ButtonLink>
            <Button icon={Save} loading={saving} onClick={save} disabled={!dirty}>Save changes</Button>
          </>
        )}
      />
      <SchemaForm groups={schema} value={value} errors={errors} onChange={(v) => { setValue(v); setDirty(true); }} />

      <div className={`fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur transition-transform lg:left-64 ${dirty ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <p className="text-sm text-stone-600">You have unsaved changes.</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => { setValue(baseline); setDirty(false); }}>Discard</Button>
            <Button icon={Save} loading={saving} onClick={save}>Save changes</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
