import { useEffect, useRef, useState } from 'react';
import { useCampus } from '../Context';
import { useStoredState } from '../storage';
import { Button, Confirm } from '../ui';
import { dateKey } from './Calendar';

function chime(context, rest) {
  if (!context || context.state !== 'running') return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime;
  oscillator.frequency.value = rest ? 660 : 880;
  gain.gain.setValueAtTime(.12, start);
  gain.gain.exponentialRampToValueAtTime(.001, start + .5);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + .5);
}

export default function FocusTimer({ CardHead }) {
  const { notify } = useCampus();
  const [type, setType] = useStoredState('cq_timer_type', 'default', true);
  const [focus, setFocus] = useStoredState('cq_custom_focus', 25);
  const [rest, setRest] = useStoredState('cq_custom_break', 5);
  const [sessions, setSessions] = useStoredState('cq_sessions', 0);
  const [total, setTotal] = useStoredState('cq_focus_today', 0);
  const [totalDate, setTotalDate] = useStoredState('cq_focus_date', '', true);
  const [isBreak, setIsBreak] = useState(false);
  const [left, setLeft] = useState(() => (type === 'custom' ? focus : 25) * 60);
  const [endsAt, setEndsAt] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const audio = useRef(null);
  const focusMinutes = type === 'custom' ? focus : 25;
  const breakMinutes = type === 'custom' ? rest : 5;

  useEffect(() => () => { audio.current?.close().catch(() => {}); }, []);

  useEffect(() => {
    if (endsAt === null) return;
    const interval = setInterval(() => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))), 250);
    return () => clearInterval(interval);
  }, [endsAt]);

  useEffect(() => {
    if (left !== 0 || endsAt === null) return;
    if (!isBreak) {
      const today = dateKey(new Date());
      setSessions(count => count + 1);
      setTotal(minutes => (totalDate && totalDate !== today ? 0 : minutes) + focusMinutes);
      setTotalDate(today);
    }
    chime(audio.current, isBreak);
    notify(isBreak ? 'Break ended. Ready to focus again?' : 'Focus session completed!');
    const seconds = (isBreak ? focusMinutes : breakMinutes) * 60;
    setIsBreak(!isBreak);
    setLeft(seconds);
    setEndsAt(Date.now() + seconds * 1000);
  }, [left, endsAt, isBreak, focusMinutes, breakMinutes, totalDate, notify, setTotal, setSessions, setTotalDate]);

  function reset(minutes = focusMinutes) {
    setEndsAt(null);
    setIsBreak(false);
    setLeft(minutes * 60);
  }

  function toggle() {
    if (endsAt !== null) {
      setEndsAt(null);
      return;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (AudioContext) {
      audio.current ??= new AudioContext();
      audio.current.resume().catch(() => {});
    }
    setEndsAt(Date.now() + left * 1000);
  }

  return <section className="card c-timer">
    <CardHead eyebrow="Study" title="Focus Timer"><div className="timer-mode">{isBreak ? 'Break' : 'Focus'}</div></CardHead>
    <div className="timer-options">
      <div className="timer-tabs">{[['default', 'Default (25m)'], ['custom', 'Custom']].map(([mode, label]) =>
        <button type="button" key={mode} className={`timer-tab${type === mode ? ' active' : ''}`} aria-pressed={type === mode}
          onClick={() => { setType(mode); reset(mode === 'custom' ? focus : 25); }}>{label}</button>
      )}</div>
      {type === 'custom' && <form className="timer-custom-config" onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const minutes = Number(values.get('focus'));
        setFocus(minutes);
        setRest(Number(values.get('break')));
        reset(minutes);
      }}>
        {[['focus', 'Focus', focus, 180], ['break', 'Break', rest, 60]].map(([name, label, value, max]) =>
          <label className="timer-field" key={name}>{label}
            <span className="timer-input-box"><input type="number" name={name} min="1" max={max} defaultValue={value} required />
              <span className="timer-unit">min</span></span>
          </label>)}
        <button type="submit" className="btn-timer-apply">Set</button>
      </form>}
    </div>
    <div className="timer-display">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</div>
    <div className="timer-dots">{Array.from({ length: 4 }, (_, i) => <span key={i} className={i < sessions % 4 ? 'filled' : ''} />)}</div>
    <div className="timer-controls">
      <button type="button" className="btn-timer" aria-label="Reset timer" onClick={() => reset()}>↺</button>
      <button type="button" className="btn-timer primary" onClick={toggle}>{endsAt === null ? 'Start' : 'Pause'}</button>
      <button type="button" className="btn-timer" aria-label="Skip interval" onClick={() => {
        const seconds = (isBreak ? focusMinutes : breakMinutes) * 60;
        setIsBreak(!isBreak);
        setLeft(seconds);
        if (endsAt !== null) setEndsAt(Date.now() + seconds * 1000);
      }}>⏭</button>
    </div>
    <div className="timer-stat-row cq-split">
      <span>Total Focus Today: <strong>{!totalDate || totalDate === dateKey(new Date()) ? total : 0} min</strong></span>
      <Button kind="ghost" small onClick={() => setConfirm(true)}>Reset count</Button>
    </div>
    {confirm && <Confirm title="Reset Focus Count" label="Reset count" onClose={() => setConfirm(false)} onConfirm={() => {
      setSessions(0); setTotal(0); setTotalDate(dateKey(new Date()));
    }}>Reset your focus minutes and completed sessions?</Confirm>}
  </section>;
}
