import { useState } from 'react';
import { useCampus } from '../Context';
import { newId, removeItem, updateItem } from '../storage';
import { Button, Confirm, DetailsForm, Empty, Header, Modal, Tabs } from '../ui';
import { useLinkedItem } from '../useLinkedItem';

const filters = [['all', 'All'], ['pending', 'Pending'], ['done', 'Completed']];
const coreSubjects = ['Web Design', 'Animation & Multimedia', 'Responsive Design', 'UI Prototyping'];

export default function Assignments() {
  const { assignments, setAssignments, subjects, notify } = useCampus();
  const [filter, setFilter] = useState('all');
  const [subject, setSubject] = useState('all');
  const [dialog, setDialog] = useLinkedItem('submit');
  const done = assignments.filter(item => item.done).length;
  const item = assignments.find(entry => entry.id === dialog?.id);
  const subjectOptions = [...new Set([...coreSubjects, ...subjects.map(entry => entry.name), ...assignments.map(entry => entry.subject)])];
  const fields = [
    { name: 'title', label: 'Assignment title' }, { name: 'subject', label: 'Subject', options: subjectOptions },
    { name: 'due', label: 'Due date', placeholder: 'Example: Dec 10' },
    { name: 'priority', label: 'Priority', options: [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']] },
    { name: 'desc', label: 'Instructions', type: 'textarea', required: false },
  ];

  const visible = assignments.filter(entry =>
    (filter === 'all' || entry.done === (filter === 'done')) && (subject === 'all' || entry.subject === subject)
  );

  function close() { setDialog(null); }

  function save(values) {
    if (item) updateItem(setAssignments, item.id, values);
    else setAssignments(items => [...items, { ...values, id: newId(), done: false, submission: null }]);
    notify(item ? 'Assignment updated' : 'Assignment added');
    close();
  }

  return <>
    <Header title="Assignments" subtitle="Track what's due and check things off as you finish.">
      <Button disabled={!done} onClick={() => setDialog({ type: 'clear' })}>Clear Completed</Button>
      <Button kind="primary" onClick={() => setDialog({ type: 'add' })}>+ Add Assignment</Button>
    </Header>
    <div className="stats-overview-bar cq-section-gap">
      {[
        ['Total Assigned', assignments.length, 'blue'], ['Pending Deadlines', assignments.length - done, 'amber'],
        ['Completed', done, 'teal'], ['Completion Rate', `${assignments.length ? Math.round(done * 100 / assignments.length) : 0}%`, ''],
      ].map(([label, value, color]) => <div className="stat-box" key={label}>
        <div className={'stat-box-num ' + color}>{value}</div><div className="stat-box-label">{label}</div>
      </div>)}
    </div>
    <div className="cq-filter-bar">
      <Tabs options={filters} value={filter} onChange={setFilter} />
      <select aria-label="Filter by subject" value={subject} className="cq-select" onChange={event => setSubject(event.target.value)}>
        <option value="all">All Subjects</option>{subjectOptions.map(name => <option key={name}>{name}</option>)}
      </select>
    </div>
    <div className="assignment-list">
      {visible.length ? visible.map(entry => <article key={entry.id} className={`assignment-card${entry.done ? ' done' : ''}`}>
        <button type="button" className="assignment-check" aria-label={'Mark ' + entry.title + (entry.done ? ' pending' : ' completed')}
          aria-pressed={entry.done} onClick={() => updateItem(setAssignments, entry.id, { done: !entry.done })}>{entry.done ? '✓' : ''}</button>
        <div className="assignment-body"><div className="assignment-title">{entry.title}</div>
          <div className="assignment-sub">{entry.subject} · Due {entry.due}</div></div>
        <div className="assignment-right">
          <span className={`deadline-pill ${{ high: 'urgent', medium: 'soon', low: 'later' }[entry.priority]}`}>{entry.priority}</span>
          <Button small onClick={() => setDialog({ type: 'submit', id: entry.id })}>{entry.submission ? 'View Submission' : 'Submit'}</Button>
          <button type="button" className="task-btn" aria-label={'Edit ' + entry.title} onClick={() => setDialog({ type: 'edit', id: entry.id })}>✏️</button>
          <button type="button" className="task-btn" aria-label={'Delete ' + entry.title} onClick={() => setDialog({ type: 'delete', id: entry.id })}>🗑️</button>
        </div>
      </article>) : <Empty>No assignments match these filters.</Empty>}
    </div>
    {(dialog?.type === 'add' || dialog?.type === 'edit' && item) && <Modal title={item ? 'Edit Assignment' : 'New Assignment'} onClose={close}>
      <DetailsForm initial={item ?? { priority: 'medium' }} fields={fields} onSave={save} submitLabel={item ? 'Save Changes' : 'Create Assignment'} />
    </Modal>}
    {dialog?.type === 'submit' && item && <Modal title={item.title} onClose={close}>
      <p>{item.subject} · Due {item.due}</p><p>{item.desc}</p>
      {item.submission && <p>Submitted {item.submission.date} · {item.submission.file || 'Notes only'}{item.submission.grade && ` · Grade: ${item.submission.grade}`}</p>}
      <DetailsForm initial={{ notes: item.submission?.notes }} submitLabel={item.submission ? 'Resubmit Work' : 'Submit Assignment'}
        fields={[{ name: 'file', label: 'Project file or archive', type: 'file', required: false },
          { name: 'notes', label: 'Submission notes or repository link', type: 'textarea', required: false }]}
        onSave={({ file, notes }) => {
          const filename = file?.name || item.submission?.file || '';
          if (!filename && !notes) return 'Attach a file or enter submission notes.';
          updateItem(setAssignments, item.id, { done: true, submission: {
            file: filename, notes, date: new Date().toLocaleDateString(), grade: null,
          } });
          notify('Assignment submission recorded');
          close();
        }} />
    </Modal>}
    {dialog?.type === 'delete' && item && <Confirm title="Delete Assignment" onClose={close}
      onConfirm={() => removeItem(setAssignments, item.id)}>Delete {item.title}?</Confirm>}
    {dialog?.type === 'clear' && <Confirm title="Clear Completed Assignments" label="Clear Completed" onClose={close}
      onConfirm={() => setAssignments(items => items.filter(entry => !entry.done))}>Remove all completed assignments?</Confirm>}
  </>;
}
