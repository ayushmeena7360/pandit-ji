import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CalendarClock, CheckCircle2, FileText, Images, Inbox, MailWarning, Sparkles } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { formatDate, formatTime, timeAgo } from '../../lib/format';
import { PAGE_META } from '../pageSchemas';
import { BOOKING_STATUS, Card, EmptyState, ENQUIRY_STATUS, ErrorBox, Loading, PageHeader, StatusBadge } from '../components/ui';

function Stat({ label, value, Icon, tone, to, sub }) {
  return (
    <Link to={to} className="group rounded-lg border border-stone-200 bg-white p-5 transition hover:border-stone-300 hover:shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-stone-500">{label}</p>
        <span className={`rounded-md p-2 ${tone}`}><Icon className="h-4 w-4" /></span>
      </div>
      <p className="mt-3 text-3xl font-semibold tabular-nums text-stone-900">{value ?? '—'}</p>
      {sub && <p className="mt-1 text-xs text-stone-500">{sub}</p>}
    </Link>
  );
}

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch('/admin/stats', { cacheable: false });
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  const { enquiries, bookings, content, recentEnquiries, recentBookings, upcoming } = data;

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of enquiries, booking requests and website content." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Total enquiries" value={enquiries.total} Icon={Inbox} tone="bg-sky-50 text-sky-700" to="/admin/enquiries" sub={`${enquiries.new} new`} />
        <Stat label="Pending enquiries" value={enquiries.open} Icon={MailWarning} tone="bg-amber-50 text-amber-700" to="/admin/enquiries?status=new" sub="New, contacted or in progress" />
        <Stat label="Total booking requests" value={bookings.total} Icon={CalendarClock} tone="bg-violet-50 text-violet-700" to="/admin/bookings" sub={`${bookings.pending} awaiting confirmation`} />
        <Stat label="Confirmed bookings" value={bookings.confirmed} Icon={CalendarCheck} tone="bg-emerald-50 text-emerald-700" to="/admin/bookings?status=confirmed" />
        <Stat label="Completed bookings" value={bookings.completed} Icon={CheckCircle2} tone="bg-stone-100 text-stone-700" to="/admin/bookings?status=completed" />
        <Stat label="Services" value={content.servicesTotal} Icon={Sparkles} tone="bg-orange-50 text-orange-700" to="/admin/services" sub={`${content.servicesActive} visible on website`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Recent enquiries" actions={<Link to="/admin/enquiries" className="inline-flex items-center gap-1 text-sm font-medium text-maroon hover:underline">View all<ArrowRight className="h-3.5 w-3.5" /></Link>} bodyClass="p-0">
          {recentEnquiries.length === 0 ? <EmptyState title="No enquiries yet" text="Contact form submissions will appear here." /> : (
            <ul className="divide-y divide-stone-100">
              {recentEnquiries.map((e) => (
                <li key={e._id}>
                  <Link to={`/admin/enquiries?open=${e._id}`} className="flex items-start gap-3 px-5 py-3.5 hover:bg-stone-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-stone-900">{e.name} <span className="font-normal text-stone-500">· {e.phone}</span></p>
                      <p className="truncate text-sm text-stone-500">{e.service || 'General enquiry'}{e.message ? ` — ${e.message}` : ''}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={e.status} map={ENQUIRY_STATUS} />
                      <span className="text-xs text-stone-400">{timeAgo(e.createdAt)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent booking requests" actions={<Link to="/admin/bookings" className="inline-flex items-center gap-1 text-sm font-medium text-maroon hover:underline">View all<ArrowRight className="h-3.5 w-3.5" /></Link>} bodyClass="p-0">
          {recentBookings.length === 0 ? <EmptyState title="No booking requests yet" text="Booking form submissions will appear here." /> : (
            <ul className="divide-y divide-stone-100">
              {recentBookings.map((b) => (
                <li key={b._id}>
                  <Link to={`/admin/bookings?open=${b._id}`} className="flex items-start gap-3 px-5 py-3.5 hover:bg-stone-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-stone-900">{b.name} <span className="font-normal text-stone-500">· {b.serviceTitle}</span></p>
                      <p className="text-sm text-stone-500">Preferred {formatDate(b.preferredDate)}{b.preferredTime ? `, ${formatTime(b.preferredTime)}` : ''}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={b.status} map={BOOKING_STATUS} />
                      <span className="text-xs text-stone-400">{timeAgo(b.createdAt)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <Card title="Upcoming confirmed rituals" bodyClass="p-0">
          {upcoming.length === 0 ? <EmptyState icon={CalendarCheck} title="Nothing scheduled" text="Confirmed bookings with an upcoming date show here." /> : (
            <ul className="divide-y divide-stone-100">
              {upcoming.map((b) => (
                <li key={b._id} className="flex items-center gap-4 px-5 py-3">
                  <div className="w-14 shrink-0 rounded-md border border-stone-200 py-1 text-center">
                    <p className="text-[0.65rem] font-semibold uppercase text-saffron-600">{new Date(b.preferredDate).toLocaleString('en-IN', { month: 'short' })}</p>
                    <p className="text-lg font-semibold leading-tight text-stone-900">{new Date(b.preferredDate).getUTCDate()}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{b.serviceTitle}</p>
                    <p className="truncate text-sm text-stone-500">{b.name} · {b.phone}{b.preferredTime ? ` · ${formatTime(b.preferredTime)}` : ''}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Website content">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              ['Services', `${content.servicesActive}/${content.servicesTotal} visible`, '/admin/services'],
              ['Gaya Ji places', content.places, '/admin/gaya-places'],
              ['Awards', content.awards, '/admin/awards'],
              ['Testimonials', `${content.testimonialsPublished}/${content.testimonials} published`, '/admin/testimonials'],
              ['Media library', `${content.media} images`, '/admin/media'],
              ['Pages', content.pages.length, '/admin/pages'],
            ].map(([k, v, to]) => (
              <Link key={k} to={to} className="rounded-md border border-stone-100 bg-stone-50/70 p-3 hover:border-stone-300">
                <dt className="text-xs text-stone-500">{k}</dt>
                <dd className="mt-1 font-semibold text-stone-900">{v}</dd>
              </Link>
            ))}
          </dl>
          <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-stone-500">Pages – last updated</p>
          <ul className="divide-y divide-stone-100 text-sm">
            {content.pages.map((p) => (
              <li key={p.key} className="flex items-center justify-between py-2">
                <Link to={`/admin/pages/${p.key}`} className="flex items-center gap-2 text-stone-700 hover:text-maroon"><FileText className="h-3.5 w-3.5 text-stone-400" />{PAGE_META[p.key]?.label || p.key}</Link>
                <span className="text-stone-400">{timeAgo(p.updatedAt)}</span>
              </li>
            ))}
          </ul>
          <Link to="/admin/media" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-maroon hover:underline"><Images className="h-4 w-4" />Open media library</Link>
        </Card>
      </div>
    </>
  );
}
