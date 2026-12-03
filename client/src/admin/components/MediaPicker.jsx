import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Images, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Button, cx, EmptyState, Loading, Modal, SearchInput } from './ui';

/** Uploads files to the media library. Returns the created media documents. */
export async function uploadFiles(files, { folder = 'general', variant = 'default' } = {}) {
  const fd = new FormData();
  [...files].forEach((f) => fd.append('files', f));
  fd.append('folder', folder);
  fd.append('variant', variant);
  return api.post('/admin/media', fd);
}

export function UploadButton({ onUploaded, folder, variant, multiple = true, children = 'Upload', variantBtn = 'primary', size }) {
  const ref = useRef();
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        multiple={multiple}
        className="hidden"
        onChange={async (e) => {
          const files = e.target.files;
          if (!files?.length) return;
          setBusy(true);
          try {
            const created = await uploadFiles(files, { folder, variant });
            toast.success(`${created.length} image${created.length > 1 ? 's' : ''} uploaded`);
            onUploaded?.(created);
          } catch (err) {
            toast.error(err.message);
          } finally {
            setBusy(false);
            e.target.value = '';
          }
        }}
      />
      <Button variant={variantBtn} size={size} icon={Upload} loading={busy} onClick={() => ref.current?.click()}>{children}</Button>
    </>
  );
}

/** Modal that lets the admin pick an existing image or upload a new one. */
export function MediaPickerModal({ open, onClose, onSelect, multiple = false, folder = 'general', variant }) {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState([]);
  const [dragging, setDragging] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.get(`/admin/media?limit=120${q ? `&q=${encodeURIComponent(q)}` : ''}`);
      setItems(d.items);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [q, toast]);

  useEffect(() => { if (open) { load(); setSelected([]); } }, [open, load]);

  const toggle = (m) => {
    if (!multiple) { onSelect(m.url); onClose(); return; }
    setSelected((s) => (s.includes(m.url) ? s.filter((u) => u !== m.url) : [...s, m.url]));
  };

  const onDrop = async (e) => {
    e.preventDefault();
    setDragging(false);
    const files = [...(e.dataTransfer?.files || [])].filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    try {
      const created = await uploadFiles(files, { folder, variant });
      toast.success('Uploaded');
      setItems((it) => [...created, ...it]);
      if (!multiple && created[0]) { onSelect(created[0].url); onClose(); }
    } catch (err) { toast.error(err.message); }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={multiple ? 'Choose images' : 'Choose an image'}
      size="xl"
      footer={multiple ? (
        <>
          <span className="mr-auto self-center text-sm text-stone-500">{selected.length} selected</span>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button disabled={!selected.length} onClick={() => { onSelect(selected); onClose(); }}>Add selected</Button>
        </>
      ) : null}
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={q} onChange={setQ} placeholder="Search by file name or description" className="flex-1" />
        <UploadButton
          folder={folder}
          variant={variant}
          multiple={multiple}
          onUploaded={(created) => {
            setItems((it) => [...created, ...it]);
            if (!multiple && created[0]) { onSelect(created[0].url); onClose(); }
            else setSelected((s) => [...s, ...created.map((c) => c.url)]);
          }}
        >Upload new
        </UploadButton>
      </div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cx('min-h-[300px] rounded-lg border-2 border-dashed p-3 transition', dragging ? 'border-saffron bg-saffron-50' : 'border-transparent')}
      >
        {loading ? <Loading /> : items.length === 0 ? (
          <EmptyState icon={Images} title="No images found" text="Upload images or drag and drop them here." />
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {items.map((m) => {
              const on = selected.includes(m.url);
              return (
                <li key={m._id}>
                  <button type="button" onClick={() => toggle(m)} title={m.originalName}
                    className={cx('group relative block aspect-square w-full overflow-hidden rounded-md border bg-stone-100 transition', on ? 'border-saffron ring-2 ring-saffron' : 'border-stone-200 hover:border-stone-400')}>
                    <img src={m.url} alt={m.alt} loading="lazy" className="h-full w-full object-cover" />
                    {on && <span className="absolute right-1.5 top-1.5 rounded-full bg-saffron p-0.5 text-white"><Check className="h-3.5 w-3.5" /></span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
}

/** Single image field with preview, choose/replace and remove actions. */
export function ImageField({ label, value, onChange, hint, folder = 'general', variant, aspect = 'aspect-[4/3]' }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {label && <p className="mb-1.5 text-sm font-medium text-stone-700">{label}</p>}
      <div className="flex items-start gap-4">
        <button type="button" onClick={() => setOpen(true)}
          className={cx('group relative w-36 shrink-0 overflow-hidden rounded-md border border-stone-200 bg-stone-50 sm:w-44', aspect)}>
          {value
            ? <img src={value} alt="" className="h-full w-full object-cover" />
            : <span className="flex h-full w-full flex-col items-center justify-center gap-1 text-xs text-stone-400"><ImagePlus className="h-6 w-6" />Choose image</span>}
        </button>
        <div className="flex flex-col gap-2">
          <Button variant="secondary" size="sm" icon={value ? RefreshCw : ImagePlus} onClick={() => setOpen(true)}>{value ? 'Change' : 'Choose'}</Button>
          {value && <Button variant="danger-ghost" size="sm" icon={X} onClick={() => onChange('')}>Remove</Button>}
        </div>
      </div>
      {hint && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>}
      <MediaPickerModal open={open} onClose={() => setOpen(false)} onSelect={onChange} folder={folder} variant={variant} />
    </div>
  );
}

/** Multiple images (gallery) field. */
export function GalleryField({ label, value = [], onChange, hint, folder = 'gallery' }) {
  const [open, setOpen] = useState(false);
  const move = (i, d) => {
    const next = [...value];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      {label && <p className="mb-1.5 text-sm font-medium text-stone-700">{label}</p>}
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {value.map((url, i) => (
          <li key={url} className="group relative aspect-square overflow-hidden rounded-md border border-stone-200 bg-stone-50">
            <img src={url} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/60 to-transparent p-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              <span className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} className="rounded bg-white/90 px-1.5 text-xs" aria-label="Move left">←</button>
                <button type="button" onClick={() => move(i, 1)} className="rounded bg-white/90 px-1.5 text-xs" aria-label="Move right">→</button>
              </span>
              <button type="button" onClick={() => onChange(value.filter((u) => u !== url))} className="rounded bg-white/90 p-1 text-red-600" aria-label="Remove image"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => setOpen(true)} className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-stone-300 text-xs text-stone-500 hover:border-saffron hover:text-saffron">
            <Plus className="h-5 w-5" />Add images
          </button>
        </li>
      </ul>
      {hint && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>}
      <MediaPickerModal open={open} multiple onClose={() => setOpen(false)} folder={folder}
        onSelect={(urls) => onChange([...value, ...urls.filter((u) => !value.includes(u))])} />
    </div>
  );
}
