import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampus } from '../Context';
import { newId, removeItem, updateItem } from '../storage';
import { Button, Confirm, DetailsForm, Empty, Header, Modal, Tabs } from '../ui';
import { useLinkedItem } from '../useLinkedItem';

const filters = [['all', 'All Courses'], ['active', 'In Progress'], ['completed', 'Completed']];
const fields = [
  { name: 'name', label: 'Course name' }, { name: 'code', label: 'Course code' },
  { name: 'instructor', label: 'Instructor' }, { name: 'email', label: 'Instructor email', type: 'email', required: false },
  { name: 'meta', label: 'Schedule' }, { name: 'icon', label: 'Course icon', options: ['📘', '🖥', '📱', '🎬', '🧩', '🗂', '🎨'] },
  { name: 'progress', label: 'Progress (%)', type: 'number', min: 0, max: 100 },
  { name: 'modules', label: 'Modules (one per line)', type: 'textarea', required: false },
];

export function Progress({ value, kind = 'subject' }) {
  return <>
    <div className={`${kind}-progress-row cq-progress-label`}><span>Progress</span><span>{value}%</span></div>
    <div className={`${kind}-progress`} role="progressbar" aria-label="Course progress" aria-valuenow={value}>
      <b style={{ width: `${value}%` }} /></div>
  </>;
}

export default function Subjects() {
  const { subjects, setSubjects, notify } = useCampus();
  const [filter, setFilter] = useState('all');
  const [dialog, setDialog] = useLinkedItem('details');
  const item = subjects.find(entry => entry.id === dialog?.id);
  const visible = subjects.filter(entry => filter === 'all' || (entry.progress >= 100) === (filter === 'completed'));
  const date = new Date().toLocaleDateString('en-CA');
  const close = () => setDialog(null);

  function save({ modules, ...values }) {
    const changes = { ...values, progress: Number(values.progress), modules: modules.split('\n').map(title => title.trim())
      .filter(Boolean).map(title => ({ title, done: item?.modules?.find(module => module.title === title)?.done ?? false })) };
    if (item) updateItem(setSubjects, item.id, changes);
    else setSubjects(items => [...items, { ...changes, attended: 0, totalClasses: 0, id: newId() }]);
    close();
  }

  function toggleModule(index) {
    const modules = item.modules.map((module, i) => i === index ? { ...module, done: !module.done } : module);
    updateItem(setSubjects, item.id, { modules, progress: Math.round(modules.filter(module => module.done).length * 100 / modules.length) });
  }

  return <>
    <Header title="Subjects" subtitle="Everything you're enrolled in this semester.">
      <Button onClick={() => setDialog({ type: 'attendance' })}>📊 Attendance</Button>
      <Button kind="primary" onClick={() => setDialog({ type: 'add' })}>+ Add Subject</Button>
    </Header>
    <div className="cq-filter-bar"><Tabs value={filter} options={filters} onChange={setFilter} />
      <span>Showing <strong>{visible.length}</strong> enrolled courses</span></div>
    <div className="subject-grid">{visible.length ? visible.map(entry => <article key={entry.id} className="subject-card">
      <div className="cq-split"><div className="subject-thumb" aria-hidden="true">{entry.icon}</div>
        <div className="cq-actions">
          <button type="button" className="task-btn" aria-label={'Edit ' + entry.name} onClick={() => setDialog({ type: 'edit', id: entry.id })}>✏️</button>
          <button type="button" className="task-btn" aria-label={'Drop ' + entry.name} onClick={() => setDialog({ type: 'delete', id: entry.id })}>🗑️</button>
        </div>
      </div>
      <button type="button" className="cq-plain-button subject-name" onClick={() => setDialog({ type: 'details', id: entry.id })}>{entry.name}</button>
      <div className="subject-instructor">{entry.code} · {entry.instructor}</div><div className="subject-meta">{entry.meta}</div>
      <Progress value={entry.progress} />
    </article>) : <Empty>No courses match this filter.</Empty>}</div>
    {(dialog?.type === 'add' || dialog?.type === 'edit' && item) && <Modal title={item ? 'Edit Course' : 'Enroll in a Course'} onClose={close}>
      <DetailsForm fields={fields} initial={item ? { ...item, modules: item.modules?.map(module => module.title).join('\n') } : { progress: 0 }}
        onSave={save} submitLabel={item ? 'Save Changes' : 'Enroll Course'} />
    </Modal>}
    {dialog?.type === 'details' && item && <Modal title={item.name} onClose={close}>
      <p>{item.code} · {item.instructor} · {item.meta}</p>
      {item.email && <p><a href={'mailto:' + item.email}>{item.email}</a></p>}
      <Progress value={item.progress} />
      <h3>Course Modules</h3>
      <div className="cq-react-form">{item.modules?.length ? item.modules.map((module, index) =>
        <label key={index}><input type="checkbox" checked={module.done} onChange={() => toggleModule(index)} /> {module.title}</label>
      ) : <Empty>No modules yet.</Empty>}</div>
      <p>Attendance: {item.attended ?? 0}/{item.totalClasses ?? 0}</p>
      <div className="cq-actions">
        <Button small disabled={item.lastAttended === date} onClick={() => {
          updateItem(setSubjects, item.id, { attended: (item.attended ?? 0) + 1, totalClasses: (item.totalClasses ?? 0) + 1, lastAttended: date });
          notify('Attendance recorded');
        }}>✓ {item.lastAttended === date ? 'Marked Present' : 'Mark Present Today'}</Button>
        <Link className="cq-btn cq-btn-secondary cq-btn-sm" to="/sources">🔗 Course Materials</Link>
        <Link className="cq-btn cq-btn-primary cq-btn-sm" to="/live-class">🎥 Join Class</Link>
      </div>
    </Modal>}
    {dialog?.type === 'delete' && item && <Confirm title="Drop Course" label="Drop Course" onClose={close}
      onConfirm={() => removeItem(setSubjects, item.id)}>Drop {item.name}?</Confirm>}
    {dialog?.type === 'attendance' && <Modal title="Attendance Report" onClose={close}>
      <table className="cq-table"><thead><tr><th>Course</th><th>Attended</th><th>Attendance</th></tr></thead>
        <tbody>{subjects.map(entry => <tr key={entry.id}><td>{entry.name}</td><td>{entry.attended ?? 0}/{entry.totalClasses ?? 0}</td>
          <td>{entry.totalClasses ? Math.round(entry.attended * 100 / entry.totalClasses) + '%' : '—'}</td></tr>)}</tbody>
      </table>
    </Modal>}
  </>;
}
