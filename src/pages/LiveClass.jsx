import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampus } from '../Context';
import { newId, updateItem } from '../storage';
import { Button, DetailsForm, Empty, Header, Modal, Tabs } from '../ui';
import { useLinkedItem } from '../useLinkedItem';

const filters = [['all', 'All Sessions'], ['live', '🔴 Live Now'], ['upcoming', 'Upcoming'], ['ended', 'Recordings']];
const statusLabel = { live: 'Live now', upcoming: 'Upcoming', ended: 'Ended' };
const colors = [['Blue', '#4d6bfe'], ['Pink', '#ff6b7a'], ['Green', '#2fd4a5'], ['White', '#ffffff']];

function Whiteboard({ onClose }) {
  const canvas = useRef(null);
  const drawing = useRef(null);
  const [color, setColor] = useState(colors[0][1]);

  function point(event) {
    const bounds = canvas.current.getBoundingClientRect();
    return [(event.clientX - bounds.left) * canvas.current.width / bounds.width,
      (event.clientY - bounds.top) * canvas.current.height / bounds.height];
  }

  function draw(from, to) {
    const context = canvas.current.getContext('2d');
    context.strokeStyle = color;
    context.lineWidth = 4;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(...from);
    context.lineTo(...to);
    context.stroke();
  }

  return <Modal title="Quick Whiteboard" onClose={onClose} wide>
    <div className="cq-split cq-section-gap">
      <div className="cq-actions">{colors.map(([label, option]) => <button type="button" key={option} aria-label={label}
        aria-pressed={color === option} className="cq-whiteboard-color" style={{ background: option }} onClick={() => setColor(option)} />)}</div>
      <div className="cq-actions">
        <Button small onClick={() => canvas.current.getContext('2d').clearRect(0, 0, canvas.current.width, canvas.current.height)}>Clear Board</Button>
        <Button kind="primary" small onClick={() => {
          const snapshot = document.createElement('canvas');
          snapshot.width = canvas.current.width;
          snapshot.height = canvas.current.height;
          const ctx = snapshot.getContext('2d');
          ctx.fillStyle = '#111116';
          ctx.fillRect(0, 0, snapshot.width, snapshot.height);
          ctx.drawImage(canvas.current, 0, 0);
          const link = document.createElement('a');
          link.download = 'CampusQueue_Whiteboard.png';
          link.href = snapshot.toDataURL();
          link.click();
        }}>Save Diagram</Button>
      </div>
    </div>
    <canvas ref={canvas} className="cq-whiteboard" width="900" height="480" aria-label="Drawing area"
      onPointerDown={event => {
        if (drawing.current || event.button !== 0) return;
        canvas.current.setPointerCapture(event.pointerId);
        const start = point(event);
        drawing.current = { id: event.pointerId, point: start };
        draw(start, [start[0] + .1, start[1]]);
      }}
      onPointerMove={event => {
        if (drawing.current?.id !== event.pointerId) return;
        const next = point(event);
        draw(drawing.current.point, next);
        drawing.current.point = next;
      }}
      onLostPointerCapture={event => { if (drawing.current?.id === event.pointerId) drawing.current = null; }} />
  </Modal>;
}

function Classroom({ session, onClose }) {
  const { user } = useCampus();
  const [controls, setControls] = useState({});
  const [chat, setChat] = useState(() => [
    { id: 'welcome', sender: session.instructor, text: 'Welcome everyone! Today we are discussing practical architecture and handoffs.' },
    { id: 'morning', sender: 'Nessie C.', text: 'Good morning professor!' },
    { id: 'slides', sender: 'Arnav G.', text: 'Will these slides be uploaded to the Sources tab afterwards?' },
  ]);
  const messages = useRef(null);

  useEffect(() => { messages.current.scrollTop = messages.current.scrollHeight; }, [chat]);

  return <Modal title={'Virtual Classroom — ' + session.title} onClose={onClose} wide>
    <div className="classroom-container">
      <div className="classroom-main">
        <div className="classroom-screen">
          <div className="classroom-video-mock"><div className="cq-classroom-icon">{session.icon}</div>
            <strong>{session.title}</strong><span>{controls.screen ? 'Screen sharing preview' : 'Demo presentation'}</span></div>
          <div className="classroom-instructor-badge"><span className="classroom-live-tag">LIVE</span> {session.instructor}</div>
        </div>
        <div className="classroom-controls">
          {[['mic', '🎤', 'Mute microphone'], ['camera', '📹', 'Disable camera'], ['hand', '✋', 'Raise hand'], ['screen', '🖥', 'Share screen']]
            .map(([key, icon, label]) => <button type="button" key={key} className={`classroom-btn${controls[key] ? ' active' : ''}`}
              title={label} aria-label={label} aria-pressed={!!controls[key]}
              onClick={() => setControls(current => ({ ...current, [key]: !current[key] }))}>{icon}</button>)}
          <button type="button" className="classroom-btn danger" onClick={onClose}>📞 Leave</button>
        </div>
      </div>
      <div className="classroom-chat-panel">
        <div className="classroom-chat-header"><span>Demo Session Chat</span><span>{session.attendees} students</span></div>
        <div className="classroom-chat-messages" ref={messages}>{chat.map(message => <div key={message.id} className="chat-msg">
          <span className="chat-msg-sender">{message.sender}</span><span className="chat-msg-text">{message.text}</span>
        </div>)}</div>
        <form className="classroom-chat-input-row" onSubmit={event => {
          event.preventDefault();
          const text = new FormData(event.currentTarget).get('message').trim();
          if (!text) return;
          const message = { id: newId(), text, sender: user?.name ?? 'You' };
          setChat(current => [...current, message]);
          event.currentTarget.reset();
        }}>
          <input name="message" aria-label="Message the class" placeholder="Message the class…" required />
          <Button kind="primary" type="submit" small>Send</Button>
        </form>
      </div>
    </div>
  </Modal>;
}

export default function LiveClass() {
  const { user, sessions, setSessions, notify } = useCampus();
  const [filter, setFilter] = useState('all');
  const [dialog, setDialog] = useLinkedItem('details');
  const session = sessions.find(item => item.id === dialog?.id);
  const visible = sessions.filter(item => filter === 'all' || item.status === filter);
  const close = () => setDialog(null);

  function remind(item) {
    updateItem(setSessions, item.id, { hasReminder: !item.hasReminder });
    notify(item.hasReminder ? 'Reminder removed' : 'Reminder saved');
  }

  return <>
    <Header title="Live Class" subtitle="Join sessions happening now, or see what's coming up.">
      <Button onClick={() => setDialog({ type: 'whiteboard' })}>🎨 Quick Whiteboard</Button>
      <Button kind="primary" onClick={() => setDialog({ type: 'host' })}>+ Host Study Room</Button>
    </Header>
    <div className="cq-filter-bar"><Tabs value={filter} options={filters} onChange={setFilter} /></div>
    <div className="live-list">{visible.length ? visible.map(item => <article key={item.id} className="live-item">
      <span className="live-thumb" aria-hidden="true">{item.icon}</span>
      <div className="live-info"><div className="live-title">{item.title}</div><div className="live-meta">{item.meta} · {item.attendees} students</div></div>
      <div className="live-actions"><span className={`status-pill ${item.status}`}>{item.status === 'live' && <span className="dot" />}{statusLabel[item.status]}</span>
        <button type="button" className={item.status === 'live' ? 'btn-join' : 'cq-btn cq-btn-secondary'}
          onClick={() => item.status === 'upcoming' ? remind(item) : setDialog({ type: 'details', id: item.id })}>
          {item.status === 'live' ? 'Join Class ➔' : item.status === 'ended' ? '▶ Watch Replay' : item.hasReminder ? '✓ Reminder Set' : 'Remind Me'}
        </button>
      </div>
    </article>) : <Empty>No sessions match this filter.</Empty>}</div>
    {dialog?.type === 'host' && <Modal title="Host a Virtual Study Room" onClose={close}>
      <DetailsForm fields={[
        { name: 'title', label: 'Session topic' }, { name: 'instructor', label: 'Host name' },
        { name: 'status', label: 'Session time', options: [['live', 'Start Now'], ['upcoming', 'Schedule for Later Today']] },
      ]} initial={{ instructor: user?.name ?? '' }} submitLabel="Create Study Room" onSave={values => {
        setSessions(items => [{ ...values, id: newId(), icon: '👥', attendees: 1, hasReminder: false,
          meta: values.instructor + (values.status === 'live' ? ' · Started just now' : ' · Scheduled for today') }, ...items]);
        setFilter('all');
        close();
        notify('Study room created');
      }} />
    </Modal>}
    {dialog?.type === 'whiteboard' && <Whiteboard onClose={close} />}
    {dialog?.type === 'details' && session?.status === 'live' && <Classroom key={session.id} session={session} onClose={close} />}
    {dialog?.type === 'details' && session && session.status !== 'live' && <Modal title={session.title} onClose={close}>
      <p>{session.meta} · {session.attendees} students</p>
      {session.status === 'upcoming' ? <Button onClick={() => remind(session)}>{session.hasReminder ? 'Remove Reminder' : 'Remind Me'}</Button> : <>
        <div className="cq-replay"><span>▶️</span><strong>{session.title}</strong><small>Sample recording preview</small></div>
        <div className="cq-actions cq-dialog-actions"><Link to="/sources" className="cq-btn cq-btn-secondary">📄 View Slides and Materials</Link></div>
      </>}
    </Modal>}
  </>;
}
