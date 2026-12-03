import { createContext, useContext, useEffect, useState } from 'react';
import { defaultAssignments, defaultEvents, defaultInbox, defaultSubjects, defaultSessions, defaultGroups, initialTasks } from './data';
import { newId, read, useStoredState } from './storage';

const CampusContext = createContext(null);
export const useCampus = () => useContext(CampusContext);

const demoAccounts = [
  { name: 'Alex Morgan', email: 'alex@campus.edu', password: 'password123', id: 'CQ-2026-8841', major: 'Design & Computing', semester: '5th Semester' },
  { name: 'Nessie Chantika', email: 'nessie@campus.edu', password: 'password123', id: 'CQ-2026-9042', major: 'UI/UX Prototyping', semester: '5th Semester' },
];

function publicProfile({ password, ...profile }) {
  return profile;
}

function loadUser() {
  const user = read('cq_user', null) ?? read('cq_user', null, sessionStorage);
  if (user) return publicProfile(user);
  return localStorage.getItem('cq_users') ? null : publicProfile(demoAccounts[0]);
}

export function CampusProvider({ children }) {
  const [user, setUser] = useState(loadUser);
  const [theme, setTheme] = useStoredState('cq_theme', 'dark', true);
  const [tasks, setTasks] = useStoredState('cq_tasks', initialTasks);
  const [assignments, setAssignments] = useStoredState('cq_assignments', defaultAssignments);
  const [events, setEvents] = useStoredState('cq_calendar_events', defaultEvents);
  const [subjects, setSubjects] = useStoredState('cq_subjects', defaultSubjects);
  const [sessions, setSessions] = useStoredState('cq_live_classes', defaultSessions);
  const [groups, setGroups] = useStoredState('cq_sources', defaultGroups);
  const [notes, setNotes] = useStoredState('cq_notes', '', true);
  const [inbox, setInbox] = useStoredState('cq_topbar_panels_v1', defaultInbox);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (localStorage.getItem('cq_users')) return;
    localStorage.setItem('cq_users', JSON.stringify(demoAccounts));
    localStorage.setItem('cq_user', JSON.stringify(publicProfile(demoAccounts[0])));
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(null), 2600);
    return () => clearTimeout(timeout);
  }, [notice]);

  function saveUser(account, remember = true) {
    const profile = publicProfile(account);
    localStorage.removeItem('cq_user');
    sessionStorage.removeItem('cq_user');
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('cq_user', JSON.stringify(profile));
    setUser(profile);
  }

  function authenticate(mode, values = {}) {
    return Promise.resolve().then(() => {
      const accounts = read('cq_users', demoAccounts);
      if (mode === 'demo') {
        saveUser(accounts.find(account => account.email === demoAccounts[0].email) ?? demoAccounts[0]);
        return;
      }
      const email = values.email.trim().toLowerCase();
      const account = accounts.find(entry => entry.email.toLowerCase() === email);
      if (mode === 'signup') {
        if (account) throw new Error('An account with this email already exists.');
        const profile = { name: values.name.trim(), email, password: values.password, id: 'CQ-' + newId().slice(0, 8), major: 'Computer Science & Design', semester: '5th Semester' };
        localStorage.setItem('cq_users', JSON.stringify([...accounts, profile]));
        saveUser(profile);
      } else {
        if (!account || account.password !== values.password) throw new Error('Incorrect email or password.');
        saveUser(account, values.remember);
      }
    });
  }

  function saveProfile(changes) {
    const accounts = read('cq_users', demoAccounts);
    changes.email = changes.email.toLowerCase();
    if (accounts.some(account => account.email !== user.email && account.email.toLowerCase() === changes.email)) {
      return 'An account with this email already exists.';
    }
    localStorage.setItem('cq_users', JSON.stringify(accounts.map(account =>
      account.email === user.email ? { ...account, ...changes } : account
    )));
    saveUser({ ...user, ...changes }, !sessionStorage.getItem('cq_user'));
  }

  function logout() {
    localStorage.removeItem('cq_user');
    sessionStorage.removeItem('cq_user');
    setUser(null);
  }

  function markRead(key, id) {
    setInbox(current => ({
      ...current,
      [key]: current[key].map(item => !id || item.id === id ? { ...item, unread: false } : item),
    }));
  }

  return (
    <CampusContext.Provider value={{
      user, theme, setTheme, authenticate, saveProfile, logout,
      tasks, setTasks, assignments, setAssignments, events, setEvents,
      subjects, setSubjects, groups, setGroups, sessions, setSessions,
      notes, setNotes, inbox, setInbox, markRead,
      notify: text => setNotice({ text }),
    }}>
      {children}
      {notice && <div className="cq-toast cq-react-toast" role="status">{notice.text}</div>}
    </CampusContext.Provider>
  );
}
