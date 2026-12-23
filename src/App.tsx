import { lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import Home from './pages/Home';
import { useSession } from './services/auth';
import type { ReactNode } from 'react';
import type { Role } from './data/types';

const Search = lazy(() => import('./pages/Search'));
const Book = lazy(() => import('./pages/Book'));
const Explore = lazy(() => import('./pages/Explore'));
const EResources = lazy(() => import('./pages/EResources'));
const RemoteAccess = lazy(() => import('./pages/RemoteAccess'));
const Guides = lazy(() => import('./pages/Guides'));
const Guide = lazy(() => import('./pages/Guide'));
const HerResearch = lazy(() => import('./pages/HerResearch'));
const Heritage = lazy(() => import('./pages/Heritage'));
const Visit = lazy(() => import('./pages/Visit'));
const Services = lazy(() => import('./pages/Services'));
const Events = lazy(() => import('./pages/Events'));
const News = lazy(() => import('./pages/News'));
const Gift = lazy(() => import('./pages/Gift'));
const info = () => import('./pages/Info');
const About = lazy(() => info().then((m) => ({ default: m.About })));
const Staff = lazy(() => info().then((m) => ({ default: m.Staff })));
const Faq = lazy(() => info().then((m) => ({ default: m.FaqPage })));
const Contact = lazy(() => info().then((m) => ({ default: m.Contact })));
const Accessibility = lazy(() => info().then((m) => ({ default: m.Accessibility })));
const Privacy = lazy(() => info().then((m) => ({ default: m.Privacy })));
const NotFound = lazy(() => info().then((m) => ({ default: m.NotFound })));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/my/Dashboard'));
const Reader = lazy(() => import('./pages/my/Reader'));
const Bookings = lazy(() => import('./pages/my/Bookings'));
const Thesis = lazy(() => import('./pages/my/Thesis'));
const Circles = lazy(() => import('./pages/my/Circles'));
const Papers = lazy(() => import('./pages/my/Papers'));
const Reserves = lazy(() => import('./pages/my/Reserves'));
const Requests = lazy(() => import('./pages/my/Requests'));
const Admin = lazy(() => import('./pages/Admin'));

/** Demo gate. It hides pages, it does not secure data: a real deployment must also enforce this on the server. */
function Private({ children, need }: { children: ReactNode; need?: Role }) {
  const user = useSession((s) => s.user);
  const { pathname, search } = useLocation();
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  if (need && user.role !== need) return <Navigate to="/my" replace />;
  return children;
}
const my = (el: ReactNode) => <Private>{el}</Private>;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="book/:id" element={<Book />} />
        <Route path="explore" element={<Explore />} />
        <Route path="e-resources" element={<EResources />} />
        <Route path="remote-access" element={<RemoteAccess />} />
        <Route path="research-guides" element={<Guides />} />
        <Route path="research-guides/:dept" element={<Guide />} />
        <Route path="her-research" element={<HerResearch />} />
        <Route path="heritage" element={<Heritage />} />
        <Route path="visit" element={<Visit />} />
        <Route path="services" element={<Services />} />
        <Route path="events" element={<Events />} />
        <Route path="news" element={<News />} />
        <Route path="gift-a-book" element={<Gift />} />
        <Route path="about" element={<About />} />
        <Route path="staff" element={<Staff />} />
        <Route path="faq" element={<Faq />} />
        <Route path="contact" element={<Contact />} />
        <Route path="accessibility" element={<Accessibility />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="login" element={<Login />} />
        <Route path="my" element={my(<Dashboard />)} />
        <Route path="my/reader/:id" element={my(<Reader />)} />
        <Route path="my/bookings" element={my(<Bookings />)} />
        <Route path="my/thesis" element={my(<Thesis />)} />
        <Route path="my/circles" element={my(<Circles />)} />
        <Route path="my/papers" element={my(<Papers />)} />
        <Route path="my/reserves" element={my(<Reserves />)} />
        <Route path="my/requests" element={my(<Requests />)} />
        <Route
          path="admin"
          element={
            <Private need="librarian">
              <Admin />
            </Private>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
