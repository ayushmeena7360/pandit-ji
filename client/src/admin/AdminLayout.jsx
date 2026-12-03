import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award, CalendarDays, ExternalLink, FileText, Images, Inbox, Landmark, LayoutDashboard, LogOut, Menu,
  MessageSquareQuote, Settings, Sparkles, UserCog, Users, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cx } from './components/ui';

const NAV = [
  { group: 'Overview', items: [{ to: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard }] },
  {
    group: 'Customers',
    items: [
      { to: '/admin/enquiries', label: 'Enquiries', Icon: Inbox },
      { to: '/admin/bookings', label: 'Bookings', Icon: CalendarDays },
    ],
  },
  {
    group: 'Website content',
    items: [
      { to: '/admin/pages', label: 'Pages', Icon: FileText },
      { to: '/admin/services', label: 'Services', Icon: Sparkles },
      { to: '/admin/gaya-places', label: 'Gaya Ji Places', Icon: Landmark },
      { to: '/admin/awards', label: 'Awards', Icon: Award },
      { to: '/admin/testimonials', label: 'Testimonials', Icon: MessageSquareQuote },
      { to: '/admin/media', label: 'Media Library', Icon: Images },
    ],
  },
  {
    group: 'Administration',
    items: [
      { to: '/admin/settings', label: 'Settings', Icon: Settings },
      { to: '/admin/users', label: 'Users', Icon: Users, role: 'admin' },
      { to: '/admin/account', label: 'My account', Icon: UserCog },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);

  const doLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/admin/login', { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
        <span className="font-display text-xl font-semibold text-white">Panditjiingaya</span>
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-white/70">Admin</span>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Admin">
        {NAV.map((g) => (
          <div key={g.group}>
            <p className="px-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/40">{g.group}</p>
            <ul className="mt-2 space-y-0.5">
              {g.items.filter((i) => !i.role || i.role === user?.role).map(({ to, label, Icon }) => (
                <li key={to}>
                  <NavLink to={to} className={({ isActive }) => cx(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition',
                    isActive ? 'bg-white/10 font-medium text-white shadow-[inset_2px_0_0_#DD8A3E]' : 'text-white/70 hover:bg-white/5 hover:text-white',
                  )}>
                    <Icon className="h-4 w-4" />{label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-4 w-4" />View website
        </a>
        <button type="button" onClick={doLogout} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white">
          <LogOut className="h-4 w-4" />Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-[0.95rem] text-stone-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-[#24130F] lg:block">{sidebar}</aside>

      <div className={cx('fixed inset-0 z-40 lg:hidden', !open && 'pointer-events-none')}>
        <div className={cx('absolute inset-0 bg-black/50 transition-opacity', open ? 'opacity-100' : 'opacity-0')} onClick={() => setOpen(false)} />
        <aside className={cx('absolute inset-y-0 left-0 w-72 bg-[#24130F] transition-transform', open ? 'translate-x-0' : '-translate-x-full')}>
          <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded p-1 text-white/70" aria-label="Close menu"><X className="h-5 w-5" /></button>
          {sidebar}
        </aside>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-stone-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button type="button" onClick={() => setOpen(true)} className="rounded-md p-2 text-stone-600 hover:bg-stone-100 lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <div className="flex-1" />
          <Link to="/admin/account" className="flex items-center gap-3 rounded-md px-2 py-1 hover:bg-stone-50">
            <span className="text-right leading-tight">
              <span className="block text-sm font-medium text-stone-900">{user?.name}</span>
              <span className="block text-xs capitalize text-stone-500">{user?.role}</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-maroon text-sm font-semibold text-white">{user?.name?.[0]?.toUpperCase()}</span>
          </Link>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
