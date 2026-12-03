import { Navigate, Route, Routes } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import { ConfirmProvider, Loading } from './components/ui';
import AdminLayout from './AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Enquiries from './pages/Enquiries';
import Bookings from './pages/Bookings';
import ServicesAdmin from './pages/ServicesAdmin';
import AwardsAdmin from './pages/AwardsAdmin';
import TestimonialsAdmin from './pages/TestimonialsAdmin';
import GayaPlacesAdmin from './pages/GayaPlacesAdmin';
import PagesList from './pages/PagesList';
import PageEditor from './pages/PageEditor';
import MediaLibrary from './pages/MediaLibrary';
import Settings from './pages/Settings';
import Users from './pages/Users';
import Account from './pages/Account';

function Protected({ children, role }) {
  const { user, checking } = useAuth();
  if (checking) return <div className="min-h-screen bg-stone-50"><Loading label="Checking session…" /></div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (role && user.role !== role) return <Navigate to="/admin/dashboard" replace />;
  return children;
}

export default function AdminApp() {
  return (
    <ConfirmProvider>
      <Helmet>
        <title>Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<Protected><AdminLayout /></Protected>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="services" element={<ServicesAdmin />} />
          <Route path="gaya-places" element={<GayaPlacesAdmin />} />
          <Route path="awards" element={<AwardsAdmin />} />
          <Route path="testimonials" element={<TestimonialsAdmin />} />
          <Route path="pages" element={<PagesList />} />
          <Route path="pages/:key" element={<PageEditor />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="settings" element={<Settings />} />
          <Route path="users" element={<Protected role="admin"><Users /></Protected>} />
          <Route path="account" element={<Account />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>
      </Routes>
    </ConfirmProvider>
  );
}
