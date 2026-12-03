import { useState } from 'react';
import { useCampus } from '../Context';
import { read } from '../storage';
import { Button, Header, Modal } from '../ui';

const questions = [
  ['How do I export my academic deadlines to Google Calendar or Apple Calendar?', 'Open Calendar and click Export .ics. Import the file into Google Calendar, Apple Calendar, or Outlook.'],
  ['How is my GPA calculated on the dashboard?', 'CampusQueue weights each semester’s GPA by its credit hours. Click Breakdown to view past semesters or estimate your GPA after another term.'],
  ['Can I submit assignments directly through CampusQueue?', 'Open Assignments and select Submit to record a project filename, repository link, or notes in this browser.'],
  ['Can I use the Focus Timer with custom intervals?', 'Select Custom on the Focus Timer to set your focus and break lengths. The timer plays a chime when an interval ends.'],
];

export default function Contact() {
  const { user, notify } = useCampus();
  const [office, setOffice] = useState(false);
  const [open, setOpen] = useState(-1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(event.currentTarget)].map(([name, value]) => [name, value.trim()]));
    if (!values.name || !/^[+\d\s().-]+$/.test(values.phone) || values.phone.replace(/\D/g, '').length < 7) {
      setError('Enter your name and a valid phone number with at least 7 digits.');
      return;
    }
    setBusy(true);
    setError('');
    Promise.resolve().then(() => {
      const history = read('cq_contact_submissions', []);
      localStorage.setItem('cq_contact_submissions', JSON.stringify([...history, { ...values, submittedAt: new Date().toISOString() }]));
    }).then(() => {
      setSent(true);
      notify('Message saved on this device');
    }).catch(() => setError('Could not save your message. Try again.')).finally(() => setBusy(false));
  }

  return <>
    <Header title="Contact Us" subtitle="Leave your details or contact campus support." />
    <div className="contact-layout">
      <section className="contact-info-card">
        <h2 className="contact-info-title">Let's talk</h2>
        <p className="contact-info-sub">Questions about your account, a class, or a bug you've spotted?</p>
        <div className="contact-info-list">
          {[['✉', 'Email', 'support@campusqueue.app', 'mailto:support@campusqueue.app'], ['📞', 'Phone', '+1 (555) 019-2834', 'tel:+15550192834']]
            .map(([icon, label, value, url]) => <a href={url} className="contact-row cq-text-button" key={label}>
              <span className="icon-btn" aria-hidden="true">{icon}</span>
              <span className="contact-row-content"><span className="contact-row-title">{label}</span><span className="contact-row-sub">{value}</span></span>
            </a>)}
          <button type="button" className="contact-row cq-text-button" onClick={() => setOffice(true)}>
            <span className="icon-btn" aria-hidden="true">📍</span>
            <span className="contact-row-content"><span className="contact-row-title">Office</span>
              <span className="contact-row-sub">Student Union, Room 304</span></span>
          </button>
        </div>
      </section>
      <section className="contact-form-card">
        {sent ? <div className="contact-success show" role="status">
          <div className="icn">✓</div><h3>Message saved</h3>
          <p>Your submission is stored in this browser. Use the support email to reach the team directly.</p>
          <Button onClick={() => setSent(false)}>Write Another Message</Button>
        </div> : <form onSubmit={submit}>
          {error && <div className="form-error show" role="alert">{error}</div>}
          <div className="field"><label htmlFor="cName">Full Name</label>
            <input id="cName" name="name" defaultValue={user?.name} autoComplete="name" required /></div>
          <div className="field"><label htmlFor="cPhone">Phone Number</label>
            <input id="cPhone" name="phone" type="tel" autoComplete="tel" required /></div>
          <div className="field"><label htmlFor="cEmail">Email</label>
            <input id="cEmail" name="email" type="email" defaultValue={user?.email} autoComplete="email" required /></div>
          <div className="field"><label htmlFor="cMessage">Message <span className="optional-label">(optional)</span></label>
            <textarea id="cMessage" name="message" rows="4" className="contact-message" placeholder="Tell us what this is about…" /></div>
          <button type="submit" className="auth-submit" disabled={busy}>{busy ? 'Saving…' : 'Send message'}</button>
        </form>}
      </section>
    </div>
    <section className="cq-faq"><h2>Frequently Asked Questions</h2>
      <div className="faq-accordion">
        {questions.map(([question, answer], index) => <div key={question} className={`faq-item${open === index ? ' open' : ''}`}>
          <button type="button" className="faq-question cq-text-button" aria-expanded={open === index} aria-controls={`faq-${index}`}
            onClick={() => setOpen(open === index ? -1 : index)}>{question}<span className="faq-icon">▼</span></button>
          <div className="faq-answer" id={`faq-${index}`} aria-hidden={open !== index}>{answer}</div>
        </div>)}
      </div>
    </section>
    {office && <Modal title="CampusQueue Support Office" onClose={() => setOffice(false)}>
      <p>Student Union Building · Room 304</p><h3>Weekly Office Hours</h3>
      <p>Monday–Thursday: 9:00 AM–5:00 PM</p><p>Friday: 9:00 AM–3:30 PM</p><p>Saturday and Sunday: Closed</p>
      <Button kind="primary" onClick={() => setOffice(false)}>Understood</Button>
    </Modal>}
  </>;
}
