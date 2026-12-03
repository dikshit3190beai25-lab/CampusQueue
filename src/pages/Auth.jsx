import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCampus } from '../Context';
import { Icon } from '../icons';
import { DetailsForm, Modal } from '../ui';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const empty = { name: '', email: '', password: '', confirm: '', captcha: '' };
const newCode = () => Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');

function Captcha({ code, refresh }) {
  const canvas = useRef(null);

  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    ctx.fillStyle = '#222946';
    ctx.fillRect(0, 0, 220, 44);
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = i % 2 ? '#6e79a450' : '#8996d13a';
      ctx.beginPath();
      ctx.moveTo(Math.random() * 220, Math.random() * 44);
      ctx.lineTo(Math.random() * 220, Math.random() * 44);
      ctx.stroke();
    }
    ctx.font = 'bold 27px monospace';
    ctx.textBaseline = 'middle';
    Array.from(code).forEach((letter, index) => {
      ctx.save();
      ctx.translate(25 + index * 38, 23);
      ctx.rotate((Math.random() - .5) * .35);
      ctx.fillStyle = ['#f4f6ff', '#9facff', '#83e2c5'][index % 3];
      ctx.fillText(letter, 0, 0);
      ctx.restore();
    });
  }, [code]);

  return <div className="captcha-display-row">
    <button type="button" className="captcha-canvas-wrap cq-plain-button" onClick={refresh} aria-label="Refresh verification image">
      <canvas ref={canvas} width="220" height="44" className="captcha-canvas" />
    </button>
    <button type="button" className="captcha-refresh-btn" onClick={refresh} aria-label="Refresh captcha"><Icon name="refresh" /></button>
  </div>;
}

function PasswordField({ name, label, value, onChange, signup }) {
  const [visible, setVisible] = useState(false);
  return <div className="field">
    <label htmlFor={name}>{label}</label>
    <div className="password-field">
      <input id={name} type={visible ? 'text' : 'password'} name={name} value={value} onChange={onChange}
        autoComplete={signup ? 'new-password' : 'current-password'} placeholder="••••••••" required />
      <button type="button" className="password-toggle-btn" aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible(!visible)}><Icon name={visible ? 'eye-off' : 'eye'} /></button>
    </div>
  </div>;
}

export default function Auth({ signup = false }) {
  const { authenticate, notify } = useCampus();
  const navigate = useNavigate();
  const [values, setValues] = useState(empty);
  const [code, setCode] = useState(newCode);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetDialog, setResetDialog] = useState(false);

  function change(event) {
    const { name, value } = event.target;
    setValues(current => ({ ...current, [name]: value }));
  }

  function refresh() {
    setCode(newCode());
    setValues(current => ({ ...current, captcha: '' }));
  }

  function signIn(mode) {
    setError('');
    setBusy(true);
    authenticate(mode, { ...values, remember })
      .then(() => navigate('/home', { replace: true }))
      .catch(err => { setError(err.message); refresh(); })
      .finally(() => setBusy(false));
  }

  function submit(event) {
    event.preventDefault();
    if (signup && (!values.name.trim() || values.password.length < 6 || values.password !== values.confirm)) {
      setError('Enter a name and matching passwords of at least 6 characters.');
      return;
    }
    if (code !== values.captcha.trim().toUpperCase()) {
      setError('The verification code is incorrect. Try the new code.');
      refresh();
      return;
    }
    signIn(signup ? 'signup' : 'login');
  }

  return <main className="auth-body"><section className="auth-card">
    <Link to="/" className="auth-brand"><span className="brand-mark">CQ</span><span className="brand-name">CampusQueue</span></Link>
    <h1 className="auth-heading">{signup ? 'Create your account' : 'Welcome back'}</h1>
    <p className="auth-sub">{signup ? 'Set up CampusQueue to track tasks, grades, and your class schedule.' : 'Log in to see your tasks, grades, and schedule.'}</p>
    {error && <div className="form-error show" role="alert">{error}</div>}
    <form onSubmit={submit}>
      {signup && <div className="field"><label htmlFor="name">Full name</label>
        <input id="name" name="name" value={values.name} autoComplete="name" placeholder="Nessie Chantika" onChange={change} required /></div>}
      <div className="field"><label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} autoComplete="email"
          placeholder="you@campus.edu" onChange={change} required /></div>
      <PasswordField name="password" label="Password" value={values.password} onChange={change} signup={signup} />
      {signup && <PasswordField name="confirm" label="Confirm password" value={values.confirm} onChange={change} signup />}
      <div className="field"><label htmlFor="captchaInput">Verification Code</label>
        <div className="captcha-container">
          <Captcha code={code} refresh={refresh} />
          <div className="captcha-input-wrap"><input id="captchaInput" name="captcha" value={values.captcha}
            placeholder="Enter the code above" autoComplete="off" maxLength={6} onChange={change} required /></div>
        </div>
        <div className="field-hint">Enter the characters shown above. Click the image for a new code.</div>
      </div>
      {!signup && <div className="cq-auth-options">
        <label><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} /> Remember me</label>
        <button type="button" className="dropdown-mark-read" onClick={() => setResetDialog(true)}>Forgot password?</button>
      </div>}
      <button type="submit" className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</button>
      <button type="button" className="cq-btn cq-btn-secondary cq-auth-demo" disabled={busy}
        onClick={() => signup
          ? setValues({ ...empty, name: 'Sam Student', email: `sam.${Date.now()}@campus.edu`, password: 'campus123', confirm: 'campus123' })
          : signIn('demo')}>
        {signup ? '⚡ Auto-Fill Sample Student Details' : '⚡ Quick Demo Login (Alex Morgan)'}
      </button>
    </form>
    <div className="auth-alt">{signup ? 'Already have an account?' : "Don't have an account?"} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Sign up'}</Link></div>
    {resetDialog && <Modal title="Reset Password" onClose={() => setResetDialog(false)}>
      <p>For a password reset, contact <a href="mailto:support@campusqueue.app">support@campusqueue.app</a>. You can also use the demo account.</p>
      <DetailsForm fields={[{ name: 'email', label: 'Campus Email', type: 'email' }]} submitLabel="Save demo reset request"
        onSave={({ email }) => {
          localStorage.setItem('cq_demo_reset_email', email);
          notify('Demo reset request saved on this device.');
          setResetDialog(false);
        }} />
    </Modal>}
  </section></main>;
}
