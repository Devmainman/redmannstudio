import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { Spinner } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import { Portfolio, ProjectDetail } from './pages/Portfolio.jsx';
import Services from './pages/Services.jsx';
import About from './pages/About.jsx';
import Bookings from './pages/Bookings.jsx';
import Contact from './pages/Contact.jsx';
import { Pay, PaymentVerify } from './pages/Pay.jsx';

// Admin is code-split so public visitors never download it
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'));
const Login = lazy(() => import('./admin/Login.jsx'));
const Dashboard = lazy(() => import('./admin/Dashboard.jsx'));
const AdminBookings = lazy(() => import('./admin/Bookings.jsx'));
const AdminEnquiries = lazy(() => import('./admin/Enquiries.jsx'));
const AdminProjects = lazy(() => import('./admin/Projects.jsx').then((m) => ({ default: m.AdminProjects })));
const AdminProjectEdit = lazy(() => import('./admin/Projects.jsx').then((m) => ({ default: m.AdminProjectEdit })));
const AdminPackages = lazy(() => import('./admin/Content.jsx').then((m) => ({ default: m.AdminPackages })));
const AdminServices = lazy(() => import('./admin/Content.jsx').then((m) => ({ default: m.AdminServices })));
const AdminTestimonials = lazy(() => import('./admin/Content.jsx').then((m) => ({ default: m.AdminTestimonials })));
const AdminSettings = lazy(() => import('./admin/Content.jsx').then((m) => ({ default: m.AdminSettings })));
const AdminUsers = lazy(() => import('./admin/Team.jsx').then((m) => ({ default: m.AdminUsers })));
const AdminAccount = lazy(() => import('./admin/Team.jsx').then((m) => ({ default: m.AdminAccount })));

function NotFound() {
  return (
    <section className="section center">
      <div className="container narrow">
        <span className="eyebrow">404</span>
        <h1 className="h1">This frame doesn't exist.</h1>
        <p className="lead" style={{ margin: '18px 0 28px' }}>The page you're looking for may have moved.</p>
        <Link to="/" className="btn">Back to home</Link>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="portfolio/:slug" element={<ProjectDetail />} />
          <Route path="services" element={<Services />} />
          <Route path="about" element={<About />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="contact" element={<Contact />} />
          <Route path="pay" element={<Pay />} />
          <Route path="payment/verify" element={<PaymentVerify />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="projects/:id" element={<AdminProjectEdit />} />
          <Route path="packages" element={<AdminPackages />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="testimonials" element={<AdminTestimonials />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="account" element={<AdminAccount />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
