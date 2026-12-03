import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampus } from '../Context';
import { inboxIcons } from '../icons';
import { newId } from '../storage';
import { Button, Confirm, DetailsForm, Empty, Header, Modal, Tabs } from '../ui';
import { useLinkedItem } from '../useLinkedItem';

export default function Inbox({ type }) {
  const { inbox, setInbox, markRead, user, notify } = useCampus();
  const [filter, setFilter] = useState('all');
  const [dialog, setDialog] = useLinkedItem('details');
  const messages = type === 'messages';
  const items = inbox[type];
  const item = items.find(entry => entry.id === dialog?.id);
  const visible = items.filter(entry => filter === 'all' || entry.unread);
  const close = () => setDialog(null);
  const recipients = ['Prof. Aisha Rahman', 'Mr. A. Sharma', 'Ms. N. Chantika', 'Ms. P. Kaur', 'Mr. R. Verma', 'Study Group · UI/UX', 'CampusQueue Support'];
  const action = { deadline: ['/assignment', 'Go to Assignments'], class: ['/live-class', 'Join Live Class'] }[item?.type] ?? ['/home', 'View in Dashboard'];

  function change(transform) {
    setInbox(current => ({ ...current, [type]: transform(current[type]) }));
  }

  return <>
    <Header title={messages ? 'Messages' : 'Notifications'} subtitle={messages
      ? 'Direct messages from instructors, study groups, and support.'
      : 'Updates about classes, deadlines, and your account.'}>
      <Button disabled={!items.some(entry => entry.unread)} onClick={() => markRead(type)}>Mark all read</Button>
      {messages ? <Button kind="primary" onClick={() => setDialog({ type: 'compose' })}>+ Compose</Button>
        : <Button disabled={!items.length} onClick={() => setDialog({ type: 'clear' })}>Clear All</Button>}
    </Header>
    <div className="cq-filter-bar"><Tabs options={ [['all', 'All'], ['unread', 'Unread']] } value={filter} onChange={setFilter} /></div>
    <div className="card full-list">{visible.length ? visible.map(entry =>
      <div className={`full-list-item type-${entry.type}${entry.unread ? '' : ' read'}`} key={entry.id}>
        <span className="full-list-icon" aria-hidden="true">{inboxIcons[entry.type] ?? inboxIcons.default}</span>
        <button type="button" className="full-list-body cq-plain-button"
          onClick={() => { markRead(type, entry.id); setDialog({ type: 'details', id: entry.id }); }}>
          <span className="full-list-title">{entry.title}</span><span className="full-list-text">{entry.text}</span>
          <span className="full-list-time">{entry.time}</span>
        </button>
        <button type="button" className="task-btn" aria-label={'Remove ' + entry.title} onClick={() => setDialog({ type: 'delete', id: entry.id })}>🗑️</button>
        <span className="full-list-unread-dot" />
      </div>) : <Empty>You're all caught up.</Empty>}</div>
    {dialog?.type === 'details' && item && <Modal title={item.title} onClose={close}>
      <p className="full-list-time">{item.time}</p><p className="cq-thread">{item.text}</p>
      {messages ? <>
        {item.replies?.map((reply, index) => <div className="cq-thread" key={reply.id ?? index}>
          <strong>{reply.sender}</strong> <small>{reply.time}</small><p>{reply.text}</p>
        </div>)}
        <form className="cq-react-form" onSubmit={event => {
          event.preventDefault();
          const text = new FormData(event.currentTarget).get('reply').trim();
          if (!text) return;
          const reply = { id: newId(), sender: user?.name ?? 'You', text, time: 'Just now' };
          change(items => items.map(entry => entry.id === item.id ? { ...entry, replies: [...(entry.replies ?? []), reply] } : entry));
          event.currentTarget.reset();
          notify('Reply saved');
        }}>
          <label className="cq-field">Write Reply<textarea name="reply" className="cq-textarea" required /></label>
          <div className="cq-actions"><Button kind="danger" onClick={() => setDialog({ type: 'delete', id: item.id })}>Delete Conversation</Button>
            <Button kind="primary" type="submit">Send Reply</Button></div>
        </form>
      </> : <div className="cq-actions">
        <Button kind="danger" onClick={() => setDialog({ type: 'delete', id: item.id })}>Dismiss</Button>
        <Link to={action[0]} className="cq-btn cq-btn-primary">{action[1]} ➔</Link>
      </div>}
    </Modal>}
    {dialog?.type === 'compose' && <Modal title="Compose Message" onClose={close}>
      <DetailsForm fields={[
        { name: 'recipient', label: 'Recipient', options: recipients }, { name: 'subject', label: 'Subject' },
        { name: 'body', label: 'Message', type: 'textarea' },
      ]} submitLabel="Send Message" onSave={({ recipient, subject, body }) => {
        change(items => [{ id: newId(), title: recipient, text: `${subject}: ${body}`, time: 'Just now', type: 'msg', unread: false, replies: [] }, ...items]);
        close();
        notify('Message saved on this device');
      }} />
    </Modal>}
    {dialog?.type === 'delete' && item && <Confirm title={messages ? 'Delete Conversation' : 'Dismiss Notification'} onClose={close}
      label={messages ? 'Delete' : 'Dismiss'} onConfirm={() => change(items => items.filter(entry => entry.id !== item.id))}>
      Remove {item.title}?
    </Confirm>}
    {dialog?.type === 'clear' && <Confirm title="Clear Notifications" label="Clear All" onClose={close}
      onConfirm={() => change(() => [])}>Remove all notifications?</Confirm>}
  </>;
}
