import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampus } from '../Context';
import { download, newId, webUrl } from '../storage';
import { Button, Confirm, DetailsForm, Empty, Header, Modal, Tabs } from '../ui';
import { useLinkedItem } from '../useLinkedItem';

const filters = [['all', 'All Materials'], ['pdf', '📄 PDFs'], ['video', '🎞 Videos'], ['link', '🔗 Links'], ['bookmarked', '⭐ Bookmarked']];
const icons = { pdf: '📄', video: '🎞', link: '🔗' };
const defaultLinks = {
  src_4: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Media_queries',
  src_8: 'https://developer.mozilla.org/',
};

export default function Sources() {
  const { user, groups, setGroups, subjects, setNotes, notify } = useCampus();
  const [filter, setFilter] = useState('all');
  const [dialog, setDialog] = useLinkedItem('details');
  const group = groups.find(entry => entry.items.some(item => item.id === dialog?.id));
  const item = group?.items.find(entry => entry.id === dialog?.id);
  const visible = groups.map(entry => ({ ...entry, items: entry.items.filter(item =>
    filter === 'all' || (filter === 'bookmarked' ? item.bookmarked : item.type === filter)
  ) })).filter(entry => entry.items.length);
  const close = () => setDialog(null);
  const subjectNames = [...new Set([...groups.map(entry => entry.subject), ...subjects.map(entry => entry.name)])];

  function changeResource(subject, transform) {
    setGroups(entries => entries.map(entry => entry.subject === subject ? { ...entry, items: transform(entry.items) } : entry));
  }

  function bundle() {
    const content = groups.flatMap(entry => [entry.subject, ...entry.items.map(item => `• ${item.name} (${item.meta})\n  ${item.desc || ''}`), '']);
    download('CampusQueue_Study_Bundle.txt', ['CampusQueue Study Bundle', user?.name ?? 'Student', '', ...content].join('\n'));
  }

  return <>
    <Header title="Sources" subtitle="Slides, readings, and reference material from your classes.">
      <Button onClick={bundle}>📦 Course Bundle</Button>
      <Button kind="primary" onClick={() => setDialog({ type: 'add' })}>+ Add Resource</Button>
    </Header>
    <div className="cq-filter-bar"><Tabs options={filters} value={filter} onChange={setFilter} /></div>
    <div className="card">
      {visible.length ? visible.map(entry => <section className="sources-group" key={entry.subject}>
        <h2 className="sources-group-title">{entry.subject}</h2>
        {entry.items.map(resource => <div className="source-item" key={resource.id}>
          <span className="source-icon" aria-hidden="true">{resource.icon || icons[resource.type]}</span>
          <div className="source-body"><div className="source-name">{resource.name}</div><div className="source-meta">{resource.meta}</div></div>
          <button type="button" className="task-btn cq-bookmark" aria-label={(resource.bookmarked ? 'Remove bookmark for ' : 'Bookmark ') + resource.name}
            aria-pressed={!!resource.bookmarked} onClick={() => changeResource(entry.subject, items =>
              items.map(item => item.id === resource.id ? { ...item, bookmarked: !item.bookmarked } : item))}>{resource.bookmarked ? '★' : '☆'}</button>
          <button type="button" className="source-open" onClick={() => setDialog({ type: 'details', id: resource.id })}>Open</button>
          <button type="button" className="task-btn" aria-label={'Remove ' + resource.name} onClick={() => setDialog({ type: 'delete', id: resource.id })}>🗑️</button>
        </div>)}
      </section>) : <Empty>No resources match this filter.</Empty>}
    </div>
    {dialog?.type === 'add' && <Modal title="Add Learning Resource" onClose={close}>
      <DetailsForm fields={[
        { name: 'name', label: 'Resource title' }, { name: 'subject', label: 'Subject group', options: subjectNames },
        { name: 'type', label: 'Material type', options: [['pdf', 'PDF Document'], ['video', 'Video Lecture'], ['link', 'Reference Link']] },
        { name: 'meta', label: 'File details', placeholder: 'Example: PDF · 1.4 MB' },
        { name: 'url', label: 'Resource URL', type: 'url', required: false },
        { name: 'desc', label: 'Overview & notes', type: 'textarea', required: false },
      ]} submitLabel="Add Resource" onSave={({ subject, url, ...values }) => {
        if (url && !webUrl(url)) return 'Enter an HTTP or HTTPS URL.';
        const resource = { ...values, url: webUrl(url), id: newId(), icon: icons[values.type], bookmarked: false };
        setGroups(entries => entries.some(entry => entry.subject === subject)
          ? entries.map(entry => entry.subject === subject ? { ...entry, items: [resource, ...entry.items] } : entry)
          : [...entries, { subject, items: [resource] }]);
        close();
        notify('Resource added to library');
      }} />
    </Modal>}
    {dialog?.type === 'details' && item && <Modal title={item.name} onClose={close}>
      <p>{group.subject} · {item.meta}</p><p>{item.desc}</p>
      <div className="cq-actions">
        {item.type === 'pdf' && <>
          <Button onClick={() => {
            setNotes(current => current + (current ? '\n' : '') + `[Study Note: ${item.name} (${group.subject})] ${item.desc || ''}`);
            notify('Added to Quick Notes');
          }}>📝 Add to Notes</Button>
          <Button onClick={() => download(item.name.replace(/\.pdf$/i, '') + '_notes.txt', `${item.name}\n${group.subject}\n\n${item.desc ?? ''}`)}>⬇ Download Summary</Button>
        </>}
        {item.type === 'video' && <Link className="cq-btn cq-btn-secondary" to="/live-class">🎥 Go to Live Classroom</Link>}
        {(webUrl(item.url) || defaultLinks[item.id]) && <a className="cq-btn cq-btn-primary" href={webUrl(item.url) || defaultLinks[item.id]}
          target="_blank" rel="noreferrer">{item.type === 'video' ? '▶ Open Video' : 'Open Resource ↗'}</a>}
        {item.type === 'video' && !webUrl(item.url) && <span className="source-meta">This sample resource has no recording attached.</span>}
      </div>
    </Modal>}
    {dialog?.type === 'delete' && item && <Confirm title="Remove Resource" label="Remove" onClose={close}
      onConfirm={() => changeResource(group.subject, items => items.filter(resource => resource.id !== item.id))}>Remove {item.name}?</Confirm>}
  </>;
}
