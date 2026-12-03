# CampusQueue

CampusQueue is a student task manager built with React, Vite, React Router, and Chart.js. It brings tasks, assignments, deadlines, classes, study materials, and notes into one workspace. Data is stored in the browser.

## Run locally

Use Node.js 20.19+ on the 20.x line, or Node.js 22.12 and later.

```bash
npm install
npm run dev
```

Open the URL printed in the terminal. Use `npm run build` to create the production build in `dist/`.

## Project structure

| Route | React file | Purpose |
| --- | --- | --- |
| `/` | `src/App.jsx`, `src/Layout.jsx` | Splash screen and navigation |
| `/home` | `src/pages/Dashboard.jsx` | Tasks, GPA, routine, deadlines and notes |
| `/calendar` | `src/pages/Calendar.jsx` | Monthly calendar, event editing and iCalendar export |
| `/subject` | `src/pages/Subjects.jsx` | Subjects, syllabus modules and attendance |
| `/assignment` | `src/pages/Assignments.jsx` | Assignments, filters and submission records |
| `/live-class` | `src/pages/LiveClass.jsx` | Demo classroom, reminders and whiteboard |
| `/sources` | `src/pages/Sources.jsx` | Study resources, bookmarks and course bundles |
| `/messages`, `/notifications` | `src/pages/Inbox.jsx` | Message threads and notifications |
| `/contact` | `src/pages/Contact.jsx` | Contact form, office hours and FAQs |
| `/login`, `/signup` | `src/pages/Auth.jsx` | Demo accounts and CAPTCHA |

| File or folder | Purpose |
| --- | --- |
| `index.html`, `src/main.jsx` | HTML entry and React root |
| `src/Context.jsx` | Shared state for the account, theme, tasks, assignments, courses and inbox |
| `src/storage.js` | Local storage, item updates and browser downloads |
| `src/data.js` | Sample lists, course icons and GPA history |
| `src/icons.jsx` | SVG artwork stored in an array and rendered using `.map()` |
| `src/pages/FocusTimer.jsx` | Default and custom focus/break intervals |
| `src/ui.jsx`, `src/useLinkedItem.js` | Reusable UI and links to individual items |
| `css/`, `src/react.css` | Shared and page-specific styles |
| `vercel.json` | Direct route and legacy `.html` URL support on Vercel |

`useState` manages page and form state. `useEffect` handles browser storage, timers, and Chart.js setup and cleanup. `useContext` exposes shared data through the CampusQueue provider. Authentication and the contact form use Promise chains, and the GPA chart uses a Promise-based dynamic import.

The project is a frontend demo. Accounts, message drafts, contact submissions, and assignment submission metadata are stored locally. Live classrooms and recordings use demo data.

## Team

- Dikshit Hasija
- Krishna Sareen
- Arnav Goel
