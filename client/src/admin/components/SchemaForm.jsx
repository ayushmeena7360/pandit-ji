import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button, Card, cx, Input, Select, Textarea, Toggle } from './ui';
import { GalleryField, ImageField } from './MediaPicker';

/* Immutable nested get/set by dotted path ("hero.heading"). */
export const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
export function setPath(obj, path, value) {
  const [k, ...rest] = path.split('.');
  const base = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  base[k] = rest.length ? setPath(base[k], rest.join('.'), value) : value;
  return base;
}

function move(arr, i, d) {
  const next = [...arr];
  const j = i + d;
  if (j < 0 || j >= next.length) return arr;
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** A list of plain strings (e.g. highlights). */
function StringList({ label, value = [], onChange, hint, placeholder, addLabel = 'Add item' }) {
  return (
    <div>
      {label && <p className="mb-1.5 text-sm font-medium text-stone-700">{label}</p>}
      <ul className="space-y-2">
        {value.map((v, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <li key={i} className="flex gap-2">
            <input className="block w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron/20"
              value={v} placeholder={placeholder} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
            <Button variant="ghost" size="icon" onClick={() => onChange(move(value, i, -1))} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => onChange(move(value, i, 1))} disabled={i === value.length - 1} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
            <Button variant="danger-ghost" size="icon" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 className="h-4 w-4" /></Button>
          </li>
        ))}
      </ul>
      <Button variant="secondary" size="sm" icon={Plus} className="mt-2" onClick={() => onChange([...value, ''])}>{addLabel}</Button>
      {hint && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>}
    </div>
  );
}

/** A list of objects, each edited with its own sub-fields (e.g. process steps, facts). */
function Repeater({ field, value = [], onChange }) {
  const blank = Object.fromEntries(field.fields.map((f) => [f.name, f.type === 'toggle' ? true : '']));
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-stone-700">{field.label}</p>
      <ol className="space-y-3">
        {value.map((item, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <li key={i} className="rounded-md border border-stone-200 bg-stone-50/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">{field.itemLabel || 'Item'} {i + 1}</span>
              <span className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => onChange(move(value, i, -1))} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => onChange(move(value, i, 1))} disabled={i === value.length - 1} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
                <Button variant="danger-ghost" size="icon" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 className="h-4 w-4" /></Button>
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {field.fields.map((sub) => (
                <FieldRenderer key={sub.name} field={sub} value={item?.[sub.name]}
                  onChange={(v) => onChange(value.map((x, k) => (k === i ? { ...x, [sub.name]: v } : x)))} />
              ))}
            </div>
          </li>
        ))}
      </ol>
      {(!field.max || value.length < field.max) && (
        <Button variant="secondary" size="sm" icon={Plus} className="mt-3" onClick={() => onChange([...value, { ...blank }])}>Add {(field.itemLabel || 'item').toLowerCase()}</Button>
      )}
    </div>
  );
}

/** Re-orderable list of fixed keys (e.g. home page section order). */
function OrderList({ field, value, onChange }) {
  const keys = (value?.length ? value : field.options.map((o) => o.value)).filter((k) => field.options.some((o) => o.value === k));
  field.options.forEach((o) => { if (!keys.includes(o.value)) keys.push(o.value); });
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-stone-700">{field.label}</p>
      <ol className="divide-y divide-stone-100 rounded-md border border-stone-200">
        {keys.map((k, i) => (
          <li key={k} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="w-5 text-stone-400">{i + 1}</span>
            <span className="flex-1 text-stone-800">{field.options.find((o) => o.value === k)?.label}</span>
            <Button variant="ghost" size="icon" onClick={() => onChange(move(keys, i, -1))} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => onChange(move(keys, i, 1))} disabled={i === keys.length - 1} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
          </li>
        ))}
      </ol>
      {field.hint && <p className="mt-1.5 text-xs text-stone-500">{field.hint}</p>}
    </div>
  );
}

export function FieldRenderer({ field, value, onChange, error }) {
  const common = { label: field.label, hint: field.hint, error };
  switch (field.type) {
    case 'textarea':
      return <Textarea {...common} rows={field.rows || 4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={field.max} required={field.required} />;
    case 'image':
      return <ImageField {...common} value={value || ''} onChange={onChange} folder={field.folder} variant={field.variant} aspect={field.aspect} />;
    case 'gallery':
      return <GalleryField {...common} value={value || []} onChange={onChange} folder={field.folder} />;
    case 'toggle':
      return <Toggle label={field.label} description={field.hint} checked={value !== false} onChange={onChange} />;
    case 'number':
      return <Input {...common} type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />;
    case 'select':
      return (
        <Select {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      );
    case 'list':
      return <StringList {...common} value={value || []} onChange={onChange} placeholder={field.placeholder} addLabel={field.addLabel} />;
    case 'repeater':
      return <Repeater field={field} value={value || []} onChange={onChange} />;
    case 'order':
      return <OrderList field={field} value={value} onChange={onChange} />;
    default:
      return <Input {...common} type={field.type || 'text'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={field.max} placeholder={field.placeholder} required={field.required} />;
  }
}

const WIDE = new Set(['textarea', 'image', 'gallery', 'list', 'repeater', 'order', 'toggle']);

/** Renders a flat array of fields bound to `value` by dotted path. */
export function FieldGrid({ fields, value, onChange, errors = {} }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={cx((f.full || WIDE.has(f.type)) && 'sm:col-span-2')}>
          <FieldRenderer field={f} value={getPath(value, f.name)} error={errors[f.name]} onChange={(v) => onChange(setPath(value, f.name, v))} />
        </div>
      ))}
    </div>
  );
}

/** Renders grouped sections as cards. A group with `toggle` gets an on/off switch in its header. */
export default function SchemaForm({ groups, value, onChange, errors }) {
  return (
    <div className="space-y-5">
      {groups.map((g) => {
        const enabled = g.toggle ? getPath(value, g.toggle) !== false : true;
        return (
          <Card
            key={g.title}
            title={g.title}
            description={g.description}
            actions={g.toggle ? <Toggle checked={enabled} onChange={(v) => onChange(setPath(value, g.toggle, v))} label={enabled ? 'Visible' : 'Hidden'} /> : null}
            bodyClass={cx(!enabled && 'opacity-50')}
          >
            <FieldGrid fields={g.fields} value={value} onChange={onChange} errors={errors} />
          </Card>
        );
      })}
    </div>
  );
}
