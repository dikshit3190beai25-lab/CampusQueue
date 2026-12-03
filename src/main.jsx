import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { CampusProvider } from './Context';
import '../css/base.css';
import '../css/topbar-panels.css';
import '../css/home.css';
import '../css/calendar.css';
import '../css/subject.css';
import '../css/live-class.css';
import '../css/assignment.css';
import '../css/sources.css';
import '../css/full-list.css';
import '../css/contact.css';
import '../css/auth-shared.css';
import '../css/index.css';
import './react.css';
import '../css/liquid-glass.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <CampusProvider><App /></CampusProvider>
  </BrowserRouter>
);
