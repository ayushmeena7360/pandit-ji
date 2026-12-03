import { useRef, useState } from 'react';
import { Copy, Images, RefreshCw, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useFetch, clearFetchCache } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { bytes, formatDateTime } from '../../lib/format';
import { UploadButton, uploadFiles } from '../components/MediaPicker';
import { Badge, Button, Card, cx, EmptyState, ErrorBox, Input, Loading, Modal, PageHeader, Pagination, SearchInput, Select, useConfirm } from '../components/ui';

function MediaDetail({ item, onClose, onChanged, onDeleted }) {
  const [alt, setAlt] = useState(item?.alt || '');
  const [busy, setBusy] = useState('');
  const [usage, setUsage] = useState(null);
  const replaceRef = useRef();
  const toast = useToast();
  const confirm = useConfirm();

  const loadUsage = async () => {
    try { setUsage((await api.get(`/admin/media/${item._id}/usage`)).usage); } catch (err) { toast.error(err.message); }
  };

  const saveAlt = async () => {
    setBusy('alt');
    try { onChanged(await api.patch(`/admin/media/${item._id}`, { alt })); toast.success('Saved'); } catch (err) { toast.error(err.message); } finally { setBusy(''); }
  };

  const replace = async (file) => {
    if (!file) return;
    setBusy('replace');
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await api.post(`/admin/media/${item._id}/replace`, fd);
      clearFetchCache();
      onChanged(res.media);
      toast.success(`Image replaced${res.updatedDocs ? ` – updated in ${res.updatedDocs} place${res.updatedDocs > 1 ? 's' : ''}` : ''}`);
    } catch (err) { toast.error(err.message); } finally { setBusy(''); }
  };

  const remove = async () => {
    let u = usage;
    if (u === null) { try { u = (await api.get(`/admin/media/${item._id}/usage`)).usage; } catch { u = []; } }
    const ok = await confirm({
      title: 'Delete image?',
      tone: 'danger',
      confirmLabel: 'Delete permanently',
      message: u.length ? (
        <div><p>This image is currently used in:</p><ul className="mt-2 list-disc pl-5">{u.map((x) => <li key={x}>{x}</li>)}</ul><p className="mt-2">Those sections will show no image until you choose a new one.</p></div>
      ) : 'The image file will be permanently deleted.',
    });
    if (!ok) return;
    try {
      await api.del(`/admin/media/${item._id}?force=1`);
      clearFetchCache();
      toast.success('Image deleted');
      onDeleted(item._id);
    } catch (err) { toast.error(err.message); }
  };

  if (!item) return null;
  return (
    <Modal open onClose={onClose} title="Image details" size="lg"
      footer={(<><Button variant="danger-ghost" icon={Trash2} onClick={remove} className="mr-auto">Delete</Button><Button variant="secondary" onClick={onClose}>Close</Button></>)}>
      <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div className="flex items-center justify-center rounded-lg bg-stone-100 p-2"><img src={item.url} alt={item.alt} className="max-h-[55vh] object-contain" /></div>
        <div className="space-y-4 text-sm">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            <dt className="text-stone-500">File</dt><dd className="break-all">{item.originalName}</dd>
            <dt className="text-stone-500">Size</dt><dd>{item.width}×{item.height} · {bytes(item.size)}</dd>
            <dt className="text-stone-500">Folder</dt><dd>{item.folder}</dd>
            <dt className="text-stone-500">Storage</dt><dd className="capitalize">{item.provider}</dd>
            <dt className="text-stone-500">Uploaded</dt><dd>{formatDateTime(item.createdAt)}</dd>
          </dl>
          <div className="flex gap-2">
            <Input className="flex-1" value={item.url} readOnly onFocus={(e) => e.target.select()} label="Image URL" />
            <Button variant="secondary" size="icon" className="self-end" aria-label="Copy URL" onClick={() => { navigator.clipboard?.writeText(new URL(item.url, window.location.origin).href); toast.success('URL copied'); }}><Copy className="h-4 w-4" /></Button>
          </div>
          <div>
            <Input label="Description (alt text)" value={alt} onChange={(e) => setAlt(e.target.value)} hint="Describes the image for screen readers and search engines." maxLength={200} />
            <Button size="sm" variant="secondary" className="mt-2" loading={busy === 'alt'} onClick={saveAlt}>Save description</Button>
          </div>
          <div className="rounded-md border border-stone-200 p-3">
            <p className="font-medium text-stone-800">Replace image</p>
            <p className="mt-0.5 text-xs text-stone-500">Upload a new file; every section using this image is updated automatically.</p>
            <input ref={replaceRef} type="file" accept="image/*" className="hidden" onChange={(e) => { replace(e.target.files?.[0]); e.target.value = ''; }} />
            <Button size="sm" className="mt-2" icon={RefreshCw} loading={busy === 'replace'} onClick={() => replaceRef.current?.click()}>Choose new file</Button>
          </div>
          <div>
            {usage === null
              ? <button type="button" onClick={loadUsage} className="text-sm font-medium text-maroon hover:underline">Where is this image used?</button>
              : usage.length === 0 ? <p className="text-stone-500">Not used on the website.</p>
                : <div><p className="text-stone-500">Used in:</p><div className="mt-1 flex flex-wrap gap-1">{usage.map((u) => <Badge key={u}>{u}</Badge>)}</div></div>}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function MediaLibrary() {
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [dragging, setDragging] = useState(false);
  const toast = useToast();
  const { data, loading, error, reload, setData } = useFetch(`/admin/media?page=${page}&limit=48&q=${encodeURIComponent(q)}&folder=${encodeURIComponent(folder)}`, { cacheable: false });
  const status = useFetch('/admin/media/status', { cacheable: false });

  const onDrop = async (e) => {
    e.preventDefault();
    setDragging(false);
    const files = [...(e.dataTransfer?.files || [])].filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    try { await uploadFiles(files, { folder: folder || 'general' }); toast.success('Uploaded'); reload(); } catch (err) { toast.error(err.message); }
  };

  return (
    <>
      <PageHeader
        title="Media library"
        description="Upload, preview, replace and delete images used across the website. Images are optimised automatically."
        actions={<UploadButton folder={folder || 'general'} onUploaded={() => { setPage(1); reload(); }}>Upload images</UploadButton>}
      />
      {status.data && !status.data.ok && (
        <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">Cloudinary is selected for storage but its credentials are missing in the server environment. Uploads will fail until they are configured.</p>
      )}
      <Card bodyClass="p-0">
        <div className="flex flex-col gap-3 border-b border-stone-100 p-4 sm:flex-row sm:items-center">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search images…" className="sm:w-72" />
          <Select value={folder} onChange={(e) => { setFolder(e.target.value); setPage(1); }} className="sm:w-48" aria-label="Folder">
            <option value="">All folders</option>
            {(data?.folders || []).map((f) => <option key={f} value={f}>{f}</option>)}
          </Select>
          <p className="text-sm text-stone-500 sm:ml-auto">{data?.total ?? 0} images · storage: {status.data?.driver || '…'}</p>
        </div>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cx('min-h-[320px] p-4 transition', dragging && 'bg-saffron-50 outline-dashed outline-2 -outline-offset-8 outline-saffron')}
        >
          {loading && !data ? <Loading /> : error ? <ErrorBox error={error} onRetry={reload} /> : data.items.length === 0 ? (
            <EmptyState icon={Images} title="No images" text="Upload images or drag and drop them here." />
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {data.items.map((m) => (
                <li key={m._id}>
                  <button type="button" onClick={() => setSelected(m)} className="group block w-full text-left">
                    <div className="aspect-square overflow-hidden rounded-md border border-stone-200 bg-stone-100">
                      <img src={m.url} alt={m.alt} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                    </div>
                    <p className="mt-1.5 truncate text-xs text-stone-600">{m.originalName}</p>
                    <p className="text-[0.7rem] text-stone-400">{m.folder} · {bytes(m.size)}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {data && <Pagination page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
      </Card>
      {selected && (
        <MediaDetail
          key={selected._id + selected.url}
          item={selected}
          onClose={() => setSelected(null)}
          onChanged={(m) => { setSelected(m); setData((d) => ({ ...d, items: d.items.map((x) => (x._id === m._id ? m : x)) })); }}
          onDeleted={() => { setSelected(null); reload(); }}
        />
      )}
    </>
  );
}
