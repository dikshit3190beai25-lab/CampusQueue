import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampus } from '../Context';
import { defaultRoutines, gpaHistories } from '../data';
import { newId, removeItem, updateItem, useStoredState } from '../storage';
import { Button, Confirm, DetailsForm, Empty, Modal, Tabs } from '../ui';
import { dateKey, EventEditor, MonthGrid } from './Calendar';
import { Progress } from './Subjects';
import { useLinkedItem } from '../useLinkedItem';
import FocusTimer from './FocusTimer';

function CardHead({ eyebrow, title, children }) {
  return <div className="card-head"><div><div className="card-eyebrow">{eyebrow}</div><h2 className="card-title">{title}</h2></div>
    {children && <div className="cq-actions">{children}</div>}</div>;
}

const taskFilters = [['all', 'All'], ['pending', 'Active'], ['done', 'Completed']];

function Tasks() {
  const { tasks, setTasks, notify } = useCampus();
  const [filter, setFilter] = useState('all');
  const [text, setText] = useState('');
  const [editText, setEditText] = useState('');
  const [dialog, setDialog] = useLinkedItem('edit');
  const totalDone = tasks.filter(task => task.done).length;
  const visible = tasks.filter(task => filter === 'all' || task.done === (filter === 'done'));
  const item = tasks.find(task => task.id === dialog?.id);
  const close = () => setDialog(null);

  return <section className="card c-tasks">
    <CardHead eyebrow="Schedule" title="Tasks">
      <span className="cq-count">{totalDone}/{tasks.length} done</span>
      <Button kind="ghost" small disabled={!totalDone} onClick={() => setDialog({ type: 'clear' })}>Clear</Button>
    </CardHead>
    <Tabs value={filter} options={taskFilters} onChange={setFilter} />
    <div className="cq-section-top">{visible.length ? visible.map(task => <div key={task.id} className={`task-row${task.done ? ' done' : ''}`}>
      {dialog?.type === 'inline' && dialog.id === task.id ? <form className="task-edit-form" onSubmit={event => {
        event.preventDefault();
        if (!editText.trim()) return;
        updateItem(setTasks, task.id, { label: editText.trim() });
        close();
      }}>
        <input aria-label="Edit task name" className="task-edit-input" value={editText} autoFocus onChange={event => setEditText(event.target.value)}
          onKeyDown={event => { if (event.key === 'Escape') close(); }} />
        <button type="submit" className="task-edit-btn-save">Save</button>
        <button type="button" className="task-edit-btn-cancel" onClick={close}>Cancel</button>
      </form> : <>
        <button type="button" className="task-check" aria-pressed={task.done} aria-label={'Mark ' + task.label + (task.done ? ' active' : ' complete')}
          onClick={() => updateItem(setTasks, task.id, { done: !task.done })}>{task.done ? '✓' : ''}</button>
        <button type="button" className="task-label cq-plain-button" onClick={() => updateItem(setTasks, task.id, { done: !task.done })}>{task.label}</button>
        <div className="task-actions">
          <button type="button" className="task-btn task-edit-btn" aria-label={'Edit ' + task.label}
            onClick={() => { setEditText(task.label); setDialog({ type: 'inline', id: task.id }); }}>✏️</button>
          <button type="button" className="task-btn task-del-btn" aria-label={'Delete ' + task.label}
            onClick={() => setDialog({ type: 'delete', id: task.id })}>🗑️</button>
        </div>
      </>}
    </div>) : <Empty>No tasks match this filter.</Empty>}</div>
    <form className="add-task" onSubmit={event => {
      event.preventDefault();
      if (!text.trim()) return;
      setTasks(items => [...items, { id: newId(), label: text.trim(), done: false }]);
      setText('');
      if (filter === 'done') setFilter('all');
      notify('Task added');
    }}>
      <input aria-label="New task" placeholder="Add a new task…" value={text} onChange={event => setText(event.target.value)} />
      <button type="submit">Add</button>
    </form>
    {dialog?.type === 'edit' && item && <Modal title="Edit Task" onClose={close}>
      <DetailsForm fields={[{ name: 'label', label: 'Task name' }]} initial={item} onSave={values => { updateItem(setTasks, item.id, values); close(); }} />
    </Modal>}
    {dialog?.type === 'delete' && item && <Confirm title="Delete Task" onClose={close} onConfirm={() => removeItem(setTasks, item.id)}>Delete {item.label}?</Confirm>}
    {dialog?.type === 'clear' && <Confirm title="Clear Completed Tasks" label="Clear Completed" onClose={close}
      onConfirm={() => setTasks(items => items.filter(task => !task.done))}>Remove all completed tasks?</Confirm>}
  </section>;
}

function Grades() {
  const { theme } = useCampus();
  const [show, setShow] = useState(false);
  const [simulated, setSimulated] = useState(null);
  const [chartError, setChartError] = useState(false);
  const canvas = useRef(null);
  const totalCredits = gpaHistories.reduce((sum, term) => sum + term.credits, 0);
  const totalPoints = gpaHistories.reduce((sum, term) => sum + term.credits * term.gpa, 0);

  useEffect(() => {
    let active = true;
    let chart;
    setChartError(false);
    import('chart.js/auto').then(({ default: Chart }) => {
      if (!active) return;
      const style = getComputedStyle(document.body);
      const labelColor = style.getPropertyValue('--text-2').trim();
      const gridColor = style.getPropertyValue('--border-soft').trim();
      chart = new Chart(canvas.current, {
        type: 'line',
        data: {
          labels: gpaHistories.map(term => term.term),
          datasets: [{ label: 'GPA', data: gpaHistories.map(term => term.gpa), borderColor: '#6580ff',
            backgroundColor: 'rgba(101, 128, 255, .14)', fill: true, pointRadius: 4, tension: .35 }],
        },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false } },
          scales: { x: { ticks: { color: labelColor }, grid: { display: false } },
            y: { min: 0, max: 4, ticks: { color: labelColor, stepSize: 1 }, grid: { color: gridColor } } } },
      });
    }).catch(() => { if (active) setChartError(true); });
    return () => { active = false; chart?.destroy(); };
  }, [theme]);

  return <section className="card c-gpa">
    <CardHead eyebrow="Subject" title="Grade Point Average">
      <div className="gpa-value">GP {gpaHistories.at(-1).gpa.toFixed(2)}</div>
      <Button small onClick={() => { setShow(true); setSimulated(null); }}>📊 Breakdown</Button>
    </CardHead>
    <div className="chart-wrap">{chartError ? <Empty>Open Breakdown to view your grades.</Empty> :
      <canvas ref={canvas} role="img" aria-label="Semester GPA chart" />}</div>
    {show && <Modal title="GPA Breakdown & Calculator" onClose={() => setShow(false)}>
      <table className="cq-table"><thead><tr><th>Semester</th><th>Credits</th><th>GPA</th></tr></thead>
        <tbody>{gpaHistories.map(term => <tr key={term.term}><td>{term.term}</td><td>{term.credits}</td><td>{term.gpa.toFixed(2)}</td></tr>)}</tbody></table>
      <p>Cumulative GPA: <strong>{(totalPoints / totalCredits).toFixed(2)}</strong></p>
      <DetailsForm fields={[
        { name: 'credits', label: 'Next semester credits', type: 'number', min: 1 },
        { name: 'gpa', label: 'Expected GPA', type: 'number', min: 0, max: 4, step: .01 },
      ]} submitLabel="Simulate" onSave={({ credits, gpa }) => {
        setSimulated((totalPoints + Number(credits) * Number(gpa)) / (totalCredits + Number(credits)));
      }} />
      {simulated !== null && <p role="status">Projected GPA: <strong>{simulated.toFixed(2)}</strong></p>}
    </Modal>}
  </section>;
}

function Notes() {
  const { notes, setNotes, notify } = useCampus();
  const [clear, setClear] = useState(false);
  return <section className="card c-notes">
    <CardHead eyebrow="Study" title="Quick Notes">
      <div className="notes-status">Saved</div>
      <Button kind="ghost" small aria-label="Insert timestamp" onClick={() => setNotes(notes + (notes ? '\n' : '') + '[' + new Date().toLocaleString() + '] ')}>⏰</Button>
      <Button kind="ghost" small aria-label="Copy notes" disabled={!notes} onClick={() => {
        if (!navigator.clipboard) { notify('Clipboard unavailable in this browser'); return; }
        navigator.clipboard.writeText(notes).then(() => notify('Notes copied')).catch(() => notify('Could not copy notes'));
      }}>📋</Button>
      <Button kind="ghost" small aria-label="Clear notes" disabled={!notes} onClick={() => setClear(true)}>🗑️</Button>
    </CardHead>
    <textarea className="notes-area" aria-label="Quick notes" placeholder="Jot down a reminder, idea, or something from class…"
      value={notes} onChange={event => setNotes(event.target.value)} />
    <div className="cq-notes-meta">{notes.trim() ? notes.trim().split(/\s+/).length : 0} words · {notes.length} chars</div>
    {clear && <Confirm title="Clear Notes" label="Clear Notes" onClose={() => setClear(false)} onConfirm={() => setNotes('')}>Delete your quick notes?</Confirm>}
  </section>;
}

const initialDeadlines = ['Build a Simple Website Design', 'Animation Storyboard Draft', 'Responsive Layout Case Study', 'UI Prototype Handoff']
  .map((title, index) => {
    const due = new Date();
    due.setDate(due.getDate() + [2, 5, 8, 14][index]);
    return { id: 'd' + index, title, subject: ['Web Design', 'Animation & Multimedia', 'Responsive Design', 'UI Prototyping'][index], due: dateKey(due) };
  });

function Deadlines() {
  const { assignments, setAssignments } = useCampus();
  const [deadlines, setDeadlines] = useStoredState('cq_dashboard_deadlines', initialDeadlines);
  const [dialog, setDialog] = useState(null);
  const item = deadlines.find(deadline => deadline.id === dialog);
  const close = () => setDialog(null);
  return <section className="card c-deadlines">
    <CardHead eyebrow="Assignment" title="Upcoming Deadlines"><Button small onClick={() => setDialog('add')}>+ New</Button></CardHead>
    <div className="deadline-list">
      {deadlines.length ? [...deadlines].sort((a, b) => a.due.localeCompare(b.due)).map(entry => {
        const date = new Date(entry.due + 'T00:00');
        const days = Math.round((date - new Date(dateKey(new Date()) + 'T00:00')) / 86400000);
        return <button type="button" key={entry.id} className="deadline-item cq-text-button" onClick={() => setDialog(entry.id)}>
          <span className="deadline-info"><span className="deadline-title">{entry.title}</span><span className="deadline-sub">
            {entry.subject} · {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></span>
          <span className={`deadline-pill ${days <= 2 ? 'urgent' : days <= 5 ? 'soon' : 'later'}`}>
            {days < 0 ? 'Overdue' : days === 0 ? 'Due today' : days + 'd left'}</span>
        </button>;
      }) : <Empty>No upcoming deadlines.</Empty>}
    </div>
    {dialog === 'add' && <Modal title="Add Deadline" onClose={close}>
      <DetailsForm fields={[{ name: 'title', label: 'Deadline title' }, { name: 'subject', label: 'Subject' }, { name: 'due', label: 'Due date', type: 'date' }]}
        initial={{ due: dateKey(new Date()) }} submitLabel="Add Deadline" onSave={values => {
          setDeadlines(items => [...items, { ...values, id: newId() }]);
          close();
        }} />
    </Modal>}
    {item && <Modal title={item.title} onClose={close}><p>{item.subject} · Due {item.due}</p>
      <div className="cq-actions"><Button kind="success" onClick={() => {
        removeItem(setDeadlines, item.id);
        const assignment = assignments.find(entry => entry.title === item.title);
        if (assignment) updateItem(setAssignments, assignment.id, { done: true });
        close();
      }}>✓ Mark Completed</Button>
        <Link className="cq-btn cq-btn-primary" to="/assignment">Submit in Assignments</Link></div>
    </Modal>}
  </section>;
}

export default function Dashboard() {
  const { events, subjects, notify } = useCampus();
  const [routines, setRoutines] = useStoredState('cq_routine', defaultRoutines);
  const [month, setMonth] = useState(() => new Date());
  const [selected, setSelected] = useState(() => new Date());
  const [routineDate, setRoutineDate] = useState(() => new Date());
  const [dialog, setDialog] = useState(null);
  const [entry, setEntry] = useState(null);
  const close = () => setDialog(null);

  return <div className="grid">
    <Tasks /><Grades />
    <section className="card c-routine">
      <CardHead eyebrow="Calendar" title="Routine"><Button small onClick={() => setDialog('add-routine')}>+ Add Block</Button></CardHead>
      <div className="routine-date">{routineDate.toLocaleDateString(undefined, { dateStyle: 'long' })}</div>
      <div className="routine-list">{routines.filter(item => !item.date || item.date === dateKey(routineDate)).map(item =>
        <button type="button" key={item.id} className={`r-item cq-text-button ${item.color || ''}`}
          onClick={() => { setEntry(item); setDialog('routine'); }}>
          <span className="r-tag">{item.tag}</span><span className="r-time">{item.time}</span><span className="r-title">{item.title}</span>
        </button>
      )}</div>
    </section>
    <MonthGrid month={month} setMonth={setMonth} selected={selected} onSelect={setSelected}
      onToday={date => { setSelected(date); setRoutineDate(date); }} events={events}>
      <Button small onClick={() => setDialog('calendar')}>+ Event</Button>
      <button type="button" className="cal-done-btn" onClick={() => { setRoutineDate(selected); notify('Routine date selected'); }}>Select</button>
    </MonthGrid>
    <section className="card c-classes">
      <CardHead eyebrow="Subject" title="Enrolled Classes"><Link className="link-see-all" to="/subject">See All</Link></CardHead>
      <div className="class-scroll">{subjects.slice(0, 4).map(item => <button type="button" key={item.id} className="class-card cq-text-button"
        onClick={() => { setEntry(item); setDialog('subject'); }}>
        <div className="class-thumb" aria-hidden="true">{item.icon}</div><div className="class-name">{item.name}</div>
        <div className="class-meta">{item.meta}</div><Progress value={item.progress} kind="class" />
      </button>)}</div>
    </section>
    <Deadlines /><Notes /><FocusTimer CardHead={CardHead} />
    {dialog === 'calendar' && <EventEditor month={month} selected={selected} onClose={value => {
      if (value) { const date = new Date(value + 'T00:00'); setMonth(date); setSelected(date); }
      close();
    }} />}
    {dialog === 'add-routine' && <Modal title="Add Routine Block" onClose={close}>
      <DetailsForm initial={{ date: dateKey(routineDate) }} fields={[
        { name: 'title', label: 'Block title' }, { name: 'tag', label: 'Type', options: ['Class', 'Assignment', 'Study', 'Personal'] },
        { name: 'date', label: 'Date', type: 'date' }, { name: 'time', label: 'Time range', placeholder: '8 AM – 10 AM' },
      ]} submitLabel="Add to Routine" onSave={values => {
        setRoutines(items => [...items, { ...values, id: newId(), color: { Class: 'pink', Assignment: 'amber', Study: 'teal' }[values.tag] }]);
        setRoutineDate(new Date(values.date + 'T00:00'));
        close();
      }} />
    </Modal>}
    {dialog === 'routine' && <Modal title={entry.title} onClose={close}>
      <p>{entry.tag} · {entry.time}</p>
      <div className="cq-actions"><Button kind="danger" onClick={() => { removeItem(setRoutines, entry.id); close(); }}>Delete from Routine</Button>
        <Link className="cq-btn cq-btn-secondary" to={entry.tag === 'Assignment' ? '/assignment' : entry.tag === 'Class' ? '/live-class' : '/calendar'}>
          Open {entry.tag === 'Assignment' ? 'Assignments' : entry.tag === 'Class' ? 'Live Class' : 'Calendar'}
        </Link></div>
    </Modal>}
    {dialog === 'subject' && <Modal title={entry.name} onClose={close}>
      <p>{entry.instructor} · {entry.meta}</p><Progress value={entry.progress} />
      <div className="cq-actions cq-dialog-actions">
        <Link className="cq-btn cq-btn-primary" to="/live-class">🎥 Join Next Session</Link>
        <Link className="cq-btn cq-btn-secondary" to={'/subject?item=' + entry.id}>📘 Full Syllabus</Link>
        <Link className="cq-btn cq-btn-secondary" to="/sources">🔗 Study Materials</Link>
      </div>
    </Modal>}
  </div>;
}
