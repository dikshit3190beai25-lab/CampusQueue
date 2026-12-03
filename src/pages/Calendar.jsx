import { useState } from 'react';
import { useLinkedItem } from '../useLinkedItem';
import { useCampus } from '../Context';
import { download, newId, removeItem, updateItem } from '../storage';
import { Button, Confirm, DetailsForm, Empty, Header, Modal, Tabs } from '../ui';

const week = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const categories = [['urgent', 'Due'], ['soon', 'Classes'], ['later', 'Events']];
const fields = [
  { name: 'title', label: 'Event Title' }, { name: 'date', label: 'Date', type: 'date' },
  { name: 'time', label: 'Time', type: 'time', required: false },
  { name: 'type', label: 'Category', options: categories },
  { name: 'location', label: 'Location / Room', required: false },
];

export function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function eventDay(event, month) {
  if (!event.date) return Number(event.day);
  return event.date.slice(0, 7) === dateKey(month).slice(0, 7) ? Number(event.date.slice(-2)) : 0;
}

function dateFor(event, month) {
  return event.date || dateKey(new Date(month.getFullYear(), month.getMonth(), Number(event.day)));
}

function timeValue(time = '') {
  const legacy = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (legacy) return String(Number(legacy[1]) % 12 + (legacy[3].toUpperCase() === 'PM' ? 12 : 0)).padStart(2, '0') + ':' + legacy[2];
  return /^\d{2}:\d{2}$/.test(time) ? time : '';
}

function calendarEscape(value = '') {
  return value.replaceAll('\\', '\\\\').replace(/\r?\n/g, '\\n').replaceAll(',', '\\,').replaceAll(';', '\\;');
}

export function MonthGrid({ month, setMonth, selected, onSelect, onToday, events, children, large }) {
  const year = month.getFullYear();
  const index = month.getMonth();
  const offset = (new Date(year, index, 1).getDay() + 6) % 7;
  const eventDays = new Set(events.map(event => eventDay(event, month)));
  const today = dateKey(new Date());

  return <div className={large ? 'card big-cal-card' : 'card c-cal'}>
    <div className="cal-card-head">
      <button type="button" className="cal-arrow-btn" aria-label="Previous month" onClick={() => setMonth(new Date(year, index - 1, 1))}>‹</button>
      <div className="cal-header-title">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
      <button type="button" className="cal-arrow-btn" aria-label="Next month" onClick={() => setMonth(new Date(year, index + 1, 1))}>›</button>
    </div>
    <div className="cal-grid">
      {week.map(day => <div className="cal-dow" key={day}>{day}</div>)}
      {Array.from({ length: 42 }, (_, i) => {
        const date = new Date(year, index, i - offset + 1);
        const key = dateKey(date);
        const day = date.getDate();
        const current = index === date.getMonth();
        const chosen = selected && dateKey(selected) === key;
        const classes = ['cal-day', !current && 'muted', key === today && 'today', chosen && 'selected', current && eventDays.has(day) && 'event'].filter(Boolean).join(' ');
        return current ? <button type="button" className={classes} key={key} onClick={() => onSelect(date)} aria-pressed={!!chosen}
          aria-label={date.toLocaleDateString(undefined, { dateStyle: 'full' })}>{day}</button>
          : <div className={classes} key={key}>{day}</div>;
      })}
    </div>
    <div className="cal-footer">
      <button type="button" className="cal-today-quick" onClick={() => { const now = new Date(); setMonth(now); onToday(now); }}>Today</button>
      {children}
    </div>
  </div>;
}

export function EventEditor({ item, month, selected, onClose }) {
  const { setEvents, notify } = useCampus();
  const date = item ? dateFor(item, month) : dateKey(selected ?? month);
  return <Modal title={item ? 'Edit Event' : 'Schedule Calendar Event'} onClose={onClose}>
    <DetailsForm fields={fields} initial={{ type: 'soon', ...item, date, time: timeValue(item?.time) }} submitLabel={item ? 'Save Changes' : 'Add Event'}
      onSave={values => {
        if (item) updateItem(setEvents, item.id, values);
        else setEvents(items => [...items, { ...values, id: newId() }]);
        notify(item ? 'Event updated' : 'Event scheduled on calendar');
        onClose(values.date);
      }} />
  </Modal>;
}

export default function Calendar() {
  const { events, setEvents, notify } = useCampus();
  const [month, setMonth] = useState(() => new Date());
  const [selected, setSelected] = useState(() => new Date());
  const [dayOnly, setDayOnly] = useState(false);
  const [category, setCategory] = useState('all');
  const [dialog, setDialog] = useLinkedItem('details');
  const item = events.find(event => event.id === dialog?.id);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const monthEvents = events.filter(event => eventDay(event, month) > 0 && eventDay(event, month) <= daysInMonth);
  const visible = monthEvents.filter(event =>
    (!dayOnly || dateFor(event, month) === dateKey(selected)) && (category === 'all' || category === event.type)
  ).sort((a, b) => eventDay(a, month) - eventDay(b, month));
  const close = () => setDialog(null);

  function exportEvents() {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = monthEvents.flatMap(event => {
      const date = dateFor(event, month).replaceAll('-', '');
      const time = timeValue(event.time).replace(':', '');
      return [
        'BEGIN:VEVENT', `UID:${event.id}-${date}@campusqueue.app`, `DTSTAMP:${stamp}`,
        time ? `DTSTART:${date}T${time}00` : `DTSTART;VALUE=DATE:${date}`,
        `SUMMARY:${calendarEscape(event.title)}`, `LOCATION:${calendarEscape(event.location)}`, 'END:VEVENT',
      ];
    });
    download('CampusQueue_Schedule_' + dateKey(month).slice(0, 7) + '.ics',
      ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CampusQueue//Calendar//EN', ...lines, 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar;charset=utf-8');
    notify('Calendar exported');
  }

  return <>
    <Header title="Calendar" subtitle="Your classes, assignments, and events for the month.">
      <Button onClick={exportEvents}>📅 Export .ics</Button>
      <Button kind="primary" onClick={() => setDialog({ type: 'add' })}>+ Add Event</Button>
    </Header>
    <div className="big-cal-layout">
      <MonthGrid month={month} setMonth={date => { setMonth(date); setSelected(date); setDayOnly(false); }}
        selected={selected} onSelect={date => { setSelected(date); setDayOnly(true); }}
        onToday={date => { setSelected(date); setDayOnly(true); }} events={monthEvents} large>
        <button type="button" className="cal-done-btn" onClick={() => setDayOnly(true)}>Select</button>
      </MonthGrid>
      <div className="card">
        <div className="cq-split cq-section-gap">
          <div className="events-panel-title">{dayOnly ? selected.toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Upcoming Events'}</div>
          {dayOnly && <Button small onClick={() => setDayOnly(false)}>Show All</Button>}
        </div>
        <Tabs options={ [['all', 'All'], ...categories] } value={category} onChange={setCategory} />
        <div className="deadline-list cq-section-top">{visible.length ? visible.map(event => <div className="deadline-item" key={event.id}>
          <button type="button" className="deadline-info cq-plain-button" onClick={() => setDialog({ type: 'details', id: event.id })}>
            <div className="deadline-title">{event.title}</div>
            <div className="deadline-sub">{eventDay(event, month)} · {event.time || 'All day'} {event.location && `· ${event.location}`}</div>
          </button>
          <span className={'deadline-pill ' + event.type}>{categories.find(([key]) => key === event.type)?.[1]}</span>
          <button type="button" className="task-btn" aria-label={'Delete ' + event.title} onClick={() => setDialog({ type: 'delete', id: event.id })}>🗑️</button>
        </div>) : <Empty>No events match this view.</Empty>}</div>
      </div>
    </div>
    {(dialog?.type === 'add' || dialog?.type === 'edit' && item) && <EventEditor item={item} month={month} selected={selected}
      onClose={value => {
        if (value) {
          const date = new Date(value + 'T00:00');
          setMonth(date);
          setSelected(date);
        }
        close();
      }} />}
    {dialog?.type === 'details' && item && <Modal title={item.title} onClose={close}>
      <p>{dateFor(item, month)} · {item.time || 'All day'} {item.location && `· ${item.location}`}</p>
      <div className="cq-actions"><Button onClick={() => setDialog({ type: 'edit', id: item.id })}>Edit Details</Button>
        <Button kind="danger" onClick={() => setDialog({ type: 'delete', id: item.id })}>Delete Event</Button></div>
    </Modal>}
    {dialog?.type === 'delete' && item && <Confirm title="Delete Event" onClose={close} onConfirm={() => removeItem(setEvents, item.id)}>
      Delete {item.title}?
    </Confirm>}
  </>;
}
