import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useCampus } from './Context';
import { Icon, inboxIcons } from './icons';
import { Confirm, DetailsForm, Modal } from './ui';

const navigation = [
  ['Main', [['home', '▤', 'Overview']]],
  ['Schedule', [['calendar', '📅', 'Calendar']]],
  ['Study', [['subject', '📘', 'Subject'], ['live-class', '🎥', 'Live Class'], ['assignment', '📝', 'Assignment'], ['sources', '🔗', 'Sources']]],
];

const panelOptions = [['messages', '✉', 'Messages'], ['notifications', '🔔', 'Notifications']];

function Brand({ className = 'brand', to = '/home' }) {
  return <Link to={to} className={className} aria-label="CampusQueue home">
    <div className="brand-mark">CQ</div><div className="brand-name">CampusQueue</div>
  </Link>;
}

function Footer() {
  return <footer className="app-footer">
    <div className="footer-brand"><div className="brand-mark">CQ</div><div className="brand-name">CampusQueue</div></div>
    <p className="footer-tagline">Student Task Management System</p>
    <div className="footer-meta"><span><strong>Team No:</strong> 1</span></div>
    <div className="footer-links"><Link to="/home">Overview</Link> · <Link to="/calendar">Calendar</Link> · <Link to="/subject">Subject</Link> · <Link to="/contact">Contact Us</Link></div>
    <div className="footer-copy">© 2026 CampusQueue. All rights reserved.</div>
  </footer>;
}

export function Splash() {
  return <div className="cq-splash">
    <Link to="/home" className="cq-splash-link">
      <div className="splash-logo">
        <div className="splash-mark">CQ</div><div className="splash-name">CampusQueue</div>
        <div className="splash-tagline">Every task, grade, and class — in one queue.</div>
      </div>
      <div className="container"><div className="square" /></div>
      <p>Loading… <span>(Click to skip)</span></p>
    </Link>
  </div>;
}

export default function Layout() {
  const { user, logout, saveProfile, notify, theme, setTheme, assignments, tasks, subjects, sessions, groups, events, inbox, markRead } = useCampus();
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState('');
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [dialog, setDialog] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const searchInput = useRef(null);
  const topbar = useRef(null);

  useEffect(() => {
    setMenu(false);
    setPanel('');
    setQuery('');
    setShowSearch(false);
    window.scrollTo(0, 0);
  }, [location.key]);

  useEffect(() => {
    function keydown(event) {
      if (event.key === 'Escape') {
        setMenu(false);
        setPanel('');
        setShowSearch(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }
    function outside(event) {
      if (!topbar.current?.contains(event.target)) {
        setPanel('');
        setShowSearch(false);
      }
    }
    function trackScroll() { setScrolled(window.scrollY > 220); }
    window.addEventListener('keydown', keydown);
    window.addEventListener('scroll', trackScroll, { passive: true });
    window.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('scroll', trackScroll);
      window.removeEventListener('pointerdown', outside);
    };
  }, []);

  const pending = assignments.filter(item => !item.done).length;
  const results = query.trim() ? [
    ...navigation.flatMap(([, links]) => links.map(([path, , text]) => [text, path, 'Page'])),
    ['Contact Us', 'contact', 'Page'],
    ...tasks.map(task => [task.label, 'home', 'Task', task.id]),
    ...assignments.map(item => [item.title, 'assignment', 'Assignment', item.id]),
    ...subjects.map(item => [item.name, 'subject', 'Subject', item.id]),
    ...sessions.map(item => [item.title, 'live-class', 'Class', item.id]),
    ...events.map(item => [item.title, 'calendar', 'Event', item.id]),
    ...groups.flatMap(group => group.items.map(item => [item.name, 'sources', 'Source', item.id])),
  ].filter(([text]) => text.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 10) : [];

  return <div className="app">
    <div className={`sidebar-backdrop${menu ? ' show' : ''}`} onClick={() => setMenu(false)} />
    <aside className={`sidebar${menu ? ' open' : ''}`} id="site-navigation">
      <Brand />
      {navigation.map(([group, links]) => <div className="nav-group" key={group}>
        <div className="nav-label">{group}</div>
        {links.map(([path, icon, label]) => <NavLink key={path} to={'/' + path} className="nav-item">
          <span className="ico">{icon}</span>{label}
          {path === 'assignment' && pending > 0 && <span className="nav-badge">{pending}</span>}
        </NavLink>)}
      </div>)}
      <div className="nav-group nav-group-bottom">
        <div className="nav-label">Setting</div>
        <button type="button" className="theme-switch-row cq-plain-button" role="switch" aria-checked={theme === 'dark'} aria-label="Dark mode"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          <span className="ico">🌓</span><span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span><span className="toggle" />
        </button>
        <NavLink to="/contact" className="nav-item"><span className="ico">📞</span>Contact Us</NavLink>
      </div>
    </aside>
    <div className="main">
      <header className="topbar" ref={topbar}>
        <div className="topbar-row-1">
          <div className="topbar-left">
            <button type="button" className="menu-toggle" aria-label="Open menu" aria-expanded={menu}
              aria-controls="site-navigation" onClick={() => setMenu(!menu)}>☰</button>
            <Brand className="topbar-brand" />
          </div>
          <div className="topbar-right">
            {user ? <div className="user-chip">
              <button type="button" className="cq-profile-button" onClick={() => setDialog('profile')} title="Student Profile & Settings">
                <span className="avatar">{user.name.trim().split(/\s+/).slice(0, 2).map(word => word[0].toUpperCase()).join('')}</span>
                <span className="user-meta"><span className="name">{user.name}</span><span className="role">Student</span></span>
              </button>
              <button type="button" className="logout-icon-btn" aria-label="Log out" onClick={() => setDialog('logout')}><Icon name="logout" /></button>
            </div> : <div className="nav-actions">
              <Link to="/login" className="btn btn-ghost">Log in</Link><Link to="/signup" className="btn btn-primary">Sign up</Link>
            </div>}
          </div>
        </div>
        <div className="topbar-row-2">
          <div className="search cq-search">🔎
            <input ref={searchInput} type="search" value={query} aria-label="Search CampusQueue"
              placeholder="Search tasks, classes, sources…" onFocus={() => { setShowSearch(true); setPanel(''); }}
              onChange={event => { setQuery(event.target.value); setShowSearch(true); }} />
            {showSearch && query.trim() && <div className="dropdown-panel open cq-search-results">
              {results.length ? results.map(([text, path, type, id]) =>
                <Link className="dropdown-item" key={id ?? path} to={`/${path}${id ? '?item=' + encodeURIComponent(id) : ''}`}>
                  {text} <small>{type}</small>
                </Link>) : <div className="dropdown-empty">No matches found.</div>}
            </div>}
          </div>
          <div className="topbar-icons">
            {panelOptions.map(([key, icon, label]) => {
              const unread = inbox[key].filter(item => item.unread).length;
              return <div className="icon-menu" key={key}>
                <button type="button" className="icon-btn" aria-label={label} aria-expanded={panel === key}
                  onClick={() => { setPanel(panel === key ? '' : key); setShowSearch(false); }}>
                  {icon}{unread > 0 && <span className="dot-flag show">{unread > 9 ? '9+' : unread}</span>}
                </button>
                {panel === key && <div className="dropdown-panel open">
                  <div className="dropdown-head"><span>{label}</span>
                    <button type="button" className="dropdown-mark-read" disabled={!unread} onClick={() => markRead(key)}>Mark all read</button>
                  </div>
                  <div className="dropdown-list">{inbox[key].length ? inbox[key].map(item =>
                    <Link className={`dropdown-item type-${item.type}${item.unread ? '' : ' read'}`} key={item.id}
                      to={`/${key}?item=${item.id}`} onClick={() => markRead(key, item.id)}>
                      <div className="dropdown-item-icon">{inboxIcons[item.type] ?? inboxIcons.default}</div>
                      <div className="dropdown-item-body"><div className="dropdown-item-title">{item.title}</div>
                        <div className="dropdown-item-text">{item.text}</div><div className="dropdown-item-time">{item.time}</div></div>
                      <span className="dropdown-item-unread" />
                    </Link>) : <div className="dropdown-empty">You're all caught up.</div>}</div>
                  <div className="dropdown-foot"><Link to={'/' + key}>View all {key}</Link></div>
                </div>}
              </div>;
            })}
          </div>
        </div>
      </header>
      <main className="content"><Outlet /><Footer /></main>
    </div>
    {scrolled && <button type="button" className="cq-back-top icon-btn" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>}
    {dialog === 'profile' && user && <Modal title="Student Profile & Settings" onClose={() => setDialog('')}>
      <p>Student ID: {user.id} · {subjects.length} courses · {tasks.filter(task => task.done).length} tasks finished</p>
      <DetailsForm initial={user} submitLabel="Save Profile" fields={[
        { name: 'name', label: 'Full name' }, { name: 'email', label: 'Email', type: 'email' },
        { name: 'major', label: 'Department / Major', required: false },
        { name: 'semester', label: 'Semester', options: ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(term => term + ' Semester') },
      ]} onSave={values => {
        const error = saveProfile(values);
        if (error) return error;
        setDialog('');
        notify('Profile saved');
      }} />
    </Modal>}
    {dialog === 'logout' && <Confirm title="Sign Out" label="Sign Out" onClose={() => setDialog('')}
      onConfirm={() => { logout(); notify('Logged out successfully'); }}>Sign out of CampusQueue?</Confirm>}
  </div>;
}
