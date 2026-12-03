import { useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, ImageOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch, clearFetchCache } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { Badge, Button, Card, EmptyState, ErrorBox, Loading, Modal, PageHeader, Toggle, useConfirm } from './ui';
import { FieldGrid } from './SchemaForm';

/**
 * Generic list + editor for orderable content collections (services, awards, testimonials, places).
 *
 * @param {object} cfg
 * @param {string} cfg.endpoint        e.g. "/admin/services"
 * @param {string} cfg.title           page title
 * @param {string} cfg.singular        e.g. "service"
 * @param {Array}  cfg.fields          SchemaForm field definitions (names relative to the document)
 * @param {object} cfg.blank           default values for a new document
 * @param {string} cfg.titleKey        field used as the item's name
 * @param {string} [cfg.imageKey]      field holding the thumbnail URL
 * @param {string} cfg.visibleKey      boolean field for visible/hidden ("active" | "published")
 * @param {Array}  [cfg.extraToggles]  [{ key, label }] additional quick toggles
 * @param {Function} [cfg.subtitle]    (doc) => string
 * @param {Function} [cfg.publicUrl]   (doc) => string
 */
export default function CollectionManager({ endpoint, title, description, singular, fields, blank, titleKey, imageKey, visibleKey, extraToggles = [], subtitle, publicUrl }) {
  const { data, loading, error, reload, setData } = useFetch(endpoint, { cacheable: false });
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  const items = data || [];

  const open = (doc) => { setErrors({}); setEditing(doc ? structuredClone(doc) : structuredClone(blank)); };

  const save = async () => {
    setSaving(true);
    setErrors({});
    try {
      const { _id, __v, createdAt, updatedAt, ...body } = editing;
      if (_id) await api.put(`${endpoint}/${_id}`, body);
      else await api.post(endpoint, body);
      toast.success(`${singular[0].toUpperCase()}${singular.slice(1)} saved`);
      clearFetchCache();
      setEditing(null);
      reload();
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const quickToggle = async (doc, key, value) => {
    setData((list) => list.map((d) => (d._id === doc._id ? { ...d, [key]: value } : d)));
    try {
      await api.patch(`${endpoint}/${doc._id}`, { [key]: value });
      clearFetchCache();
    } catch (err) {
      toast.error(err.message);
      reload();
    }
  };

  const remove = async (doc) => {
    const ok = await confirm({ title: `Delete ${singular}?`, message: `“${doc[titleKey]}” will be permanently removed from the website.`, confirmLabel: 'Delete', tone: 'danger' });
    if (!ok) return;
    try {
      await api.del(`${endpoint}/${doc._id}`);
      toast.success('Deleted');
      clearFetchCache();
      reload();
    } catch (err) { toast.error(err.message); }
  };

  const move = async (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setData(next);
    try {
      await api.post(`${endpoint}/reorder`, { ids: next.map((x) => x._id) });
      clearFetchCache();
    } catch (err) {
      toast.error(err.message);
      reload();
    }
  };

  return (
    <>
      <PageHeader title={title} description={description} actions={<Button icon={Plus} onClick={() => open(null)}>Add {singular}</Button>} />
      <Card bodyClass="p-0">
        {loading ? <Loading /> : error ? <div className="p-4"><ErrorBox error={error} onRetry={reload} /></div> : items.length === 0 ? (
          <EmptyState title={`No ${singular}s yet`} action={<Button icon={Plus} onClick={() => open(null)}>Add {singular}</Button>} />
        ) : (
          <ul className="divide-y divide-stone-100">
            {items.map((doc, i) => (
              <li key={doc._id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="hidden flex-col sm:flex">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  </div>
                  {imageKey && (
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-stone-200 bg-stone-100">
                      {doc[imageKey] ? <img src={doc[imageKey]} alt="" className="h-full w-full object-cover" loading="lazy" /> : <ImageOff className="m-auto mt-4 h-5 w-5 text-stone-300" />}
                    </div>
                  )}
                  <div className="min-w-0">
                    <button type="button" onClick={() => open(doc)} className="block truncate text-left font-medium text-stone-900 hover:text-maroon">{doc[titleKey]}</button>
                    {subtitle && <p className="line-clamp-1 text-sm text-stone-500">{subtitle(doc)}</p>}
                    {doc[visibleKey] === false && <Badge>Hidden</Badge>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pl-0 sm:pl-4">
                  <Toggle checked={doc[visibleKey] !== false} onChange={(v) => quickToggle(doc, visibleKey, v)} label={visibleKey === 'published' ? 'Published' : 'Visible'} />
                  {extraToggles.map((t) => <Toggle key={t.key} checked={Boolean(doc[t.key])} onChange={(v) => quickToggle(doc, t.key, v)} label={t.label} />)}
                  <div className="flex items-center gap-1">
                    <span className="flex sm:hidden">
                      <Button variant="ghost" size="icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
                    </span>
                    {publicUrl && doc[visibleKey] !== false && (
                      <a href={publicUrl(doc)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 w-9 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100" aria-label="View on website"><ExternalLink className="h-4 w-4" /></a>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => open(doc)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                    <Button variant="danger-ghost" size="icon" onClick={() => remove(doc)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?._id ? `Edit ${singular}` : `Add ${singular}`}
        size="lg"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={save} loading={saving}>Save</Button>
          </>
        )}
      >
        {editing && <FieldGrid fields={fields} value={editing} onChange={setEditing} errors={errors} />}
      </Modal>
    </>
  );
}
