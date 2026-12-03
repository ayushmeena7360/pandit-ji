import { Link } from 'react-router-dom';
import { ChevronRight, ExternalLink, FileText } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { timeAgo } from '../../lib/format';
import { PAGE_META } from '../pageSchemas';
import { Card, ErrorBox, Loading, PageHeader } from '../components/ui';

export default function PagesList() {
  const { data, loading, error, reload } = useFetch('/admin/pages', { cacheable: false });
  return (
    <>
      <PageHeader title="Pages" description="Edit the text, images and sections of each page on the website." />
      <Card bodyClass="p-0">
        {loading ? <Loading /> : error ? <div className="p-4"><ErrorBox error={error} onRetry={reload} /></div> : (
          <ul className="divide-y divide-stone-100">
            {data.map((p) => (
              <li key={p.key} className="flex items-center gap-4 px-5 py-4">
                <FileText className="h-5 w-5 shrink-0 text-stone-400" />
                <Link to={`/admin/pages/${p.key}`} className="min-w-0 flex-1">
                  <p className="font-medium text-stone-900 hover:text-maroon">{PAGE_META[p.key]?.label || p.key}</p>
                  <p className="text-sm text-stone-500">{PAGE_META[p.key]?.path} · {p.updatedAt ? `updated ${timeAgo(p.updatedAt)}` : 'not edited yet'}</p>
                </Link>
                <a href={PAGE_META[p.key]?.path} target="_blank" rel="noopener noreferrer" className="hidden rounded-md p-2 text-stone-500 hover:bg-stone-100 sm:block" aria-label="View page"><ExternalLink className="h-4 w-4" /></a>
                <Link to={`/admin/pages/${p.key}`} className="rounded-md p-2 text-stone-500 hover:bg-stone-100" aria-label="Edit"><ChevronRight className="h-4 w-4" /></Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
