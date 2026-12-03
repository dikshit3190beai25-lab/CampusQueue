export const initialTasks = [
  { id: 't_1', label: 'Create LMS Dashboard Design Exploration', done: false },
  { id: 't_2', label: 'Complete Animation and Multimedia’s Video', done: false },
  { id: 't_3', label: 'Read Atomic Habits', done: false },
  { id: 't_4', label: 'LMS Dashboard Design Research', done: false },
  { id: 't_5', label: 'Read User Research Book', done: true },
  { id: 't_6', label: 'Conduct User Research', done: true },
];

export const gpaHistories = [
  { term: '1st Semester', gpa: 2.9, credits: 18 },
  { term: '2nd Semester', gpa: 3.6, credits: 20 },
  { term: '3rd Semester', gpa: 2.4, credits: 18 },
  { term: '4th Semester', gpa: 3.3, credits: 22 },
  { term: '5th Semester', gpa: 4.0, credits: 20 },
];

export const defaultRoutines = [
  { id: 'r1', tag: 'Class', time: '8 AM – 10 AM', title: 'Introduction to Web Design', color: '' },
  { id: 'r2', tag: 'Class', time: '12 AM – 2 PM', title: 'Responsive Design', color: 'pink' },
  { id: 'r3', tag: 'Assignment', time: 'Deadline: 2 PM', title: 'Build a Simple Website Design', color: 'amber' },
  { id: 'r4', tag: 'Class', time: '4 PM – 6 PM', title: 'UI Prototyping Workshop', color: 'teal' },
];

export const defaultAssignments = [
  { id: 'a1', title: 'Build a Simple Website Design', subject: 'Web Design', due: 'Aug 10', priority: 'high', done: false, submission: null, desc: 'Design and code a semantic 3-page responsive portfolio website.' },
  { id: 'a2', title: 'Animation Storyboard Draft', subject: 'Animation & Multimedia', due: 'Aug 13', priority: 'medium', done: false, submission: null, desc: 'Submit initial keyframe sketches and audio timing sync.' },
  { id: 'a3', title: 'Responsive Layout Case Study', subject: 'Responsive Design', due: 'Aug 18', priority: 'medium', done: false, submission: null, desc: 'Audit mobile viewport breakpoints and submit documentation.' },
  { id: 'a4', title: 'UI Prototype Handoff', subject: 'UI Prototyping', due: 'Aug 25', priority: 'high', done: false, submission: null, desc: 'Prepare component specs, design tokens, and clickable flow for developer review.' },
  { id: 'a5', title: 'Read User Research Book', subject: 'UI Prototyping', due: 'Aug 2', priority: 'low', done: true, submission: { file: 'notes_ch1_4.pdf', date: 'Aug 1', grade: '96/100 (A)' }, desc: 'Chapters 1 through 4 summary notes.' },
  { id: 'a6', title: 'Conduct User Research', subject: 'UI Prototyping', due: 'Jul 30', priority: 'medium', done: true, submission: { file: 'interview_recordings.zip', date: 'Jul 29', grade: '92/100 (A)' }, desc: 'Interview 5 students on current task workflows.' },
];

export const defaultEvents = [
  { id: 'ev_1', day: 1, title: 'Semester check-in & Orientation', type: 'later', time: '10:00 AM', location: 'Hall A' },
  { id: 'ev_2', day: 6, title: 'Intro to Web Design class', type: 'soon', time: '8:00 AM', location: 'Room 204' },
  { id: 'ev_3', day: 9, title: 'Responsive Design class', type: 'soon', time: '12:00 PM', location: 'Lab 3' },
  { id: 'ev_4', day: 10, title: 'Build a Simple Website Design due', type: 'urgent', time: '2:00 PM', location: 'CampusQueue Portal' },
  { id: 'ev_5', day: 12, title: 'UI Prototyping Workshop', type: 'soon', time: '4:00 PM', location: 'Studio 1' },
  { id: 'ev_6', day: 13, title: 'Animation Storyboard Draft due', type: 'urgent', time: '11:59 PM', location: 'Portal' },
  { id: 'ev_7', day: 17, title: 'Guest lecture: UX Research Insights', type: 'later', time: '3:00 PM', location: 'Auditorium' },
  { id: 'ev_8', day: 18, title: 'Responsive Layout Case Study due', type: 'urgent', time: '5:00 PM', location: 'Portal' },
  { id: 'ev_9', day: 24, title: 'Midterm review session', type: 'later', time: '2:00 PM', location: 'Room 102' },
  { id: 'ev_10', day: 25, title: 'UI Prototype Handoff due', type: 'urgent', time: '2:00 PM', location: 'Portal' },
  { id: 'ev_11', day: 28, title: 'Study group: Animation & Multimedia', type: 'later', time: '6:00 PM', location: 'Library 2F' },
];

export const defaultSubjects = [
  {
    id: 's1',
    icon: '🖥',
    name: 'Introduction to Web Design',
    code: 'CS-201',
    instructor: 'Mr. A. Sharma',
    email: 'sharma@campus.edu',
    meta: 'Mon · Wed · 8–10 AM',
    progress: 72,
    attended: 14,
    totalClasses: 16,
    modules: [
      { title: 'HTML5 Semantic Structure & DOM', done: true },
      { title: 'CSS3 Selectors, Cascade & Typography', done: true },
      { title: 'Responsive Grid & Flexbox Systems', done: true },
      { title: 'CSS Animations, Transitions & Transforms', done: true },
      { title: 'Accessibility (a11y) & ARIA Guidelines', done: false },
      { title: 'Final Capstone Project & Deployment', done: false },
    ]
  },
  {
    id: 's2',
    icon: '📱',
    name: 'Responsive Design',
    code: 'CS-204',
    instructor: 'Ms. P. Kaur',
    email: 'kaur@campus.edu',
    meta: 'Tue · Thu · 12–2 PM',
    progress: 54,
    attended: 12,
    totalClasses: 14,
    modules: [
      { title: 'Mobile-First Design Paradigms', done: true },
      { title: 'Fluid Typography & Clamping Units', done: true },
      { title: 'Media Queries & Container Queries', done: true },
      { title: 'Responsive Images & Performance Budget', done: false },
      { title: 'Touch Gestures & Viewport Audits', done: false },
    ]
  },
  {
    id: 's3',
    icon: '🎬',
    name: 'Animation & Multimedia',
    code: 'CS-208',
    instructor: 'Mr. R. Verma',
    email: 'verma@campus.edu',
    meta: 'Wed · Fri · 5–7 PM',
    progress: 38,
    attended: 9,
    totalClasses: 14,
    modules: [
      { title: '12 Principles of Classic Animation', done: true },
      { title: 'Digital Storyboarding & Keyframing', done: true },
      { title: 'Audio Synchronization & Foley Tracks', done: false },
      { title: 'Motion Graphics with Canvas & SVG', done: false },
      { title: 'Rendering & Compression Optimization', done: false },
    ]
  },
  {
    id: 's4',
    icon: '🧩',
    name: 'UI Prototyping Workshop',
    code: 'CS-210',
    instructor: 'Ms. N. Chantika',
    email: 'chantika@campus.edu',
    meta: 'Thu · 4–6 PM',
    progress: 88,
    attended: 15,
    totalClasses: 16,
    modules: [
      { title: 'Figma Component Systems & Auto Layout', done: true },
      { title: 'Interactive State Variants & Micro-Interactions', done: true },
      { title: 'Design Token Documentation & Hand-off', done: true },
      { title: 'Usability Testing & Heuristic Audits', done: true },
      { title: 'Design System Governance & Release', done: false },
    ]
  },
  {
    id: 's5',
    icon: '🗂',
    name: 'Information Architecture',
    code: 'CS-215',
    instructor: 'Mr. S. Gill',
    email: 'gill@campus.edu',
    meta: 'Mon · 2–4 PM',
    progress: 61,
    attended: 11,
    totalClasses: 14,
    modules: [
      { title: 'User Mental Models & Card Sorting', done: true },
      { title: 'Sitemap Hierarchy & Taxonomy Design', done: true },
      { title: 'Faceted Navigation & Search Ergonomics', done: true },
      { title: 'Wireframing Content Models', done: false },
      { title: 'Evaluation with Tree Testing', done: false },
    ]
  },
  {
    id: 's6',
    icon: '📊',
    name: 'Data Visualization Basics',
    code: 'CS-218',
    instructor: 'Ms. K. Randhawa',
    email: 'randhawa@campus.edu',
    meta: 'Fri · 10 AM–12 PM',
    progress: 23,
    attended: 8,
    totalClasses: 12,
    modules: [
      { title: 'Visual Encoding & Gestalt Principles', done: true },
      { title: 'Choosing Chart Archetypes for Audiences', done: false },
      { title: 'Chart.js & D3.js Fundamentals', done: false },
      { title: 'Interactive Dashboards & Drill-Downs', done: false },
    ]
  },
];

export const defaultGroups = [
  {
    subject: 'Introduction to Web Design',
    items: [
      { id: 'src_1', icon: '📄', type: 'pdf', name: 'Week 1 – HTML Fundamentals.pdf', meta: 'PDF · 1.2 MB', bookmarked: true, desc: 'Covers semantic tags, DOM document structure, accessibility standards, and document outlines.' },
      { id: 'src_2', icon: '🎞', type: 'video', name: 'Layout Principles — recorded lecture', meta: 'Video · 42 min', bookmarked: false, desc: 'Full classroom walkthrough of visual hierarchy, z-index stacking contexts, and responsive layout rules.' },
    ]
  },
  {
    subject: 'Responsive Design',
    items: [
      { id: 'src_3', icon: '📄', type: 'pdf', name: 'Grid & Flexbox Cheatsheet.pdf', meta: 'PDF · 640 KB', bookmarked: true, desc: 'Visual reference guide for auto-fit, auto-fill, flex-grow ratios, and container query syntax.' },
      { id: 'src_4', icon: '🔗', type: 'link', name: 'Breakpoints reference (external site)', meta: 'Link · MDN Web Docs', bookmarked: false, desc: 'Official modern viewport references and fluid typography clamping formulas.' },
    ]
  },
  {
    subject: 'Animation & Multimedia',
    items: [
      { id: 'src_5', icon: '🎞', type: 'video', name: 'Storyboarding Basics — recorded lecture', meta: 'Video · 35 min', bookmarked: false, desc: 'Step-by-step breakdown of camera motion, easing functions, and keyframing.' },
      { id: 'src_6', icon: '📄', type: 'pdf', name: 'Animation Principles Handout.pdf', meta: 'PDF · 980 KB', bookmarked: false, desc: 'The 12 foundational Disney animation principles adapted for digital interactive interfaces.' },
    ]
  },
  {
    subject: 'UI Prototyping Workshop',
    items: [
      { id: 'src_7', icon: '📄', type: 'pdf', name: 'Prototyping Workflow Guide.pdf', meta: 'PDF · 1.5 MB', bookmarked: true, desc: 'Figma component tokens, interactive component variables, and developer handoff best practices.' },
      { id: 'src_8', icon: '🔗', type: 'link', name: 'Component library (external site)', meta: 'Link · Design Tokens CDN', bookmarked: false, desc: 'Public UI kit repository with pre-built accessible components.' },
    ]
  },
];

export const defaultSessions = [
  { id: 'c1', icon: '🖥', title: 'Introduction to Web Design', instructor: 'Mr. A. Sharma', meta: 'Mr. A. Sharma · Started 15m ago', status: 'live', attendees: 28, hasReminder: false },
  { id: 'c2', icon: '🧩', title: 'UI Prototyping Workshop', instructor: 'Ms. N. Chantika', meta: 'Ms. N. Chantika · Today, 4:00 PM', status: 'upcoming', attendees: 34, hasReminder: false },
  { id: 'c3', icon: '📱', title: 'Responsive Design', instructor: 'Ms. P. Kaur', meta: 'Ms. P. Kaur · Tomorrow, 12:00 PM', status: 'upcoming', attendees: 22, hasReminder: false },
  { id: 'c4', icon: '🎬', title: 'Animation & Multimedia', instructor: 'Mr. R. Verma', meta: 'Mr. R. Verma · Wed, 5:00 PM', status: 'upcoming', attendees: 19, hasReminder: false },
  { id: 'c5', icon: '🗂', title: 'Information Architecture', instructor: 'Mr. S. Gill', meta: 'Mr. S. Gill · Yesterday, 2:00 PM', status: 'ended', attendees: 31, hasReminder: false },
];

export const defaultInbox = {
  notifications: [
    { id: 'n1', title: 'Assignment due soon', text: 'Build a Simple Website Design is due today at 2 PM.', time: '10m ago', type: 'deadline', unread: true },
    { id: 'n2', title: 'Live class starting',  text: 'UI Prototyping Workshop begins in 30 minutes.',       time: '32m ago', type: 'class',    unread: true },
    { id: 'n3', title: 'Grade posted',          text: 'Your grade for Responsive Design quiz is now available.', time: '2h ago', type: 'default', unread: true },
    { id: 'n4', title: 'New source added',      text: 'A new reading was added to Animation & Multimedia.',  time: '1d ago',  type: 'default', unread: false },
    { id: 'n5', title: 'Calendar reminder',     text: 'Introduction to Web Design moved to 9 AM tomorrow.',  time: '2d ago',  type: 'deadline', unread: false },
  ],
  messages: [
    { id: 'm1', title: 'Prof. Aisha Rahman',  text: 'Please resubmit the wireframe file, the link expired.', time: '5m ago',  type: 'msg', unread: true },
    { id: 'm2', title: 'Study Group · UI/UX', text: 'Can we move tomorrow\u2019s sync to 4 PM instead?',      time: '48m ago', type: 'msg', unread: true },
    { id: 'm3', title: 'Marcus Webb',          text: 'Thanks for sharing your notes from today\u2019s class!', time: '3h ago',  type: 'msg', unread: false },
    { id: 'm4', title: 'CampusQueue Support',  text: 'Your account settings were updated successfully.',      time: '1d ago',  type: 'msg', unread: false },
  ],
};
