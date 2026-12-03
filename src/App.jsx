import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Layout, { Splash } from './Layout';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Calendar = lazy(() => import('./pages/Calendar'));
const Subjects = lazy(() => import('./pages/Subjects'));
const Assignments = lazy(() => import('./pages/Assignments'));
const Sources = lazy(() => import('./pages/Sources'));
const LiveClass = lazy(() => import('./pages/LiveClass'));
const Inbox = lazy(() => import('./pages/Inbox'));
const Contact = lazy(() => import('./pages/Contact'));
const Auth = lazy(() => import('./pages/Auth'));

const pages = [
  ['home', 'Student Dashboard', <Dashboard />],
  ['calendar', 'Calendar', <Calendar />],
  ['subject', 'Subjects', <Subjects />],
  ['live-class', 'Live Class', <LiveClass />],
  ['assignment', 'Assignments', <Assignments />],
  ['sources', 'Sources', <Sources />],
  ['messages', 'Messages', <Inbox key="messages" type="messages" />],
  ['notifications', 'Notifications', <Inbox key="notifications" type="notifications" />],
  ['contact', 'Contact Us', <Contact />],
];

function PageEffects() {
  const [progress, setProgress] = useState(0);
  const location = useLocation();

  useEffect(() => {
    function updateProgress() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(100, 100 * window.scrollY / scrollable) : 0);
    }
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [location.key]);

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

    function reflect(event) {
      if (!pointer.matches || !(event.target instanceof Element)) return;
      const surface = event.target.closest('.card, .auth-card');
      if (!surface) return;
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty('--card-mouse-x', `${event.clientX - bounds.left}px`);
      surface.style.setProperty('--card-mouse-y', `${event.clientY - bounds.top}px`);
    }

    window.addEventListener('pointermove', reflect, { passive: true });
    return () => window.removeEventListener('pointermove', reflect);
  }, []);

  return <>
    <div className="dynamic-bg-glow" aria-hidden="true">
      {[1, 2, 3].map(number => <span key={number} className={`blob blob-${number}`} />)}
    </div>
    <div className="scroll-progress" aria-hidden="true" style={{ width: `${progress}%` }} />
  </>;
}

function Start() {
  const navigate = useNavigate();
  useEffect(() => {
    const timer = setTimeout(() => navigate('/home', { replace: true }), 3000);
    return () => clearTimeout(timer);
  }, [navigate]);
  return <Splash />;
}

export default function App() {
  const { pathname, search } = useLocation();
  const route = pathname.slice(1).replace(/\.html$/, '');

  useEffect(() => {
    const title = pages.find(([path]) => path === route)?.[1] ?? { login: 'Log in', signup: 'Sign up' }[route];
    document.title = title ? `${title} — CampusQueue` : 'CampusQueue';
  }, [route]);

  return <>
    <PageEffects />
    <Suspense fallback={<Splash />}>
      <Routes>
        <Route path="/" element={<Start />} />
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/login" element={<Auth key="login" />} />
        <Route path="/signup" element={<Auth key="signup" signup />} />
        <Route path="/login.html" element={<Navigate to="/login" replace />} />
        <Route path="/signup.html" element={<Navigate to="/signup" replace />} />
        <Route element={<Layout />}>
          {pages.map(([path, , page]) => <Route key={path} path={path} element={page} />)}
        </Route>
        {pages.map(([path]) => <Route key={path} path={path + '.html'} element={<Navigate to={'/' + path + search} replace />} />)}
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </Suspense>
  </>;
}
