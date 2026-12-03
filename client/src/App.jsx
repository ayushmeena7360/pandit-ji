import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import { PageLoader } from './components/States';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import GayaDarshan from './pages/GayaDarshan';
import Contact from './pages/Contact';
import Awards from './pages/Awards';
import Book from './pages/Book';
import NotFound from './pages/NotFound';

// The admin app is split into its own bundle so visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route
          path="/admin/*"
          element={(
            <AuthProvider>
              <Suspense fallback={<PageLoader />}><AdminApp /></Suspense>
            </AuthProvider>
          )}
        />
        <Route element={<SiteProvider><Layout /></SiteProvider>}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="gaya-ji-darshan" element={<GayaDarshan />} />
          <Route path="contact" element={<Contact />} />
          <Route path="awards" element={<Awards />} />
          <Route path="award" element={<Navigate to="/awards" replace />} />
          <Route path="book" element={<Book />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}
