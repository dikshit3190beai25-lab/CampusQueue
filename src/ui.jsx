import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function Button({ children, kind = 'secondary', small = false, ...props }) {
  return <button type="button" className={`cq-btn cq-btn-${kind}${small ? ' cq-btn-sm' : ''}`} {...props}>{children}</button>;
}

export function Header({ title, subtitle, children }) {
  return <div className="page-head">
    <div><h1 className="page-title">{title}</h1><div className="page-sub">{subtitle}</div></div>
    {children && <div className="page-actions cq-actions">{children}</div>}
  </div>;
}

export function Tabs({ options, value, onChange }) {
  return <div className="tab-row">{options.map(([id, label]) =>
    <button type="button" key={id} className={`tab-btn${id === value ? ' active' : ''}`}
      aria-pressed={id === value} onClick={() => onChange(id)}>{label}</button>
  )}</div>;
}

export function Modal({ title, onClose, children, wide }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  function handleKey(event) {
    if (event.key === 'Escape') onClose();
    if (event.key !== 'Tab') return;
    const controls = Array.from(dialog.current.querySelectorAll('button, a[href], input, select, textarea'))
      .filter(control => !control.disabled && control.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const backdrop = <div className="cq-modal-backdrop active" onClick={event => {
    if (event.target === event.currentTarget) onClose();
  }} onKeyDown={handleKey}>
    <section ref={dialog} className={`cq-modal${wide ? ' cq-react-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="cq-modal-header">
        <div className="cq-modal-title">{title}</div>
        <button ref={closeButton} type="button" className="cq-modal-close" aria-label="Close dialog" onClick={onClose}>✕</button>
      </div>
      <div className="cq-modal-body">{children}</div>
    </section>
  </div>;

  return typeof document === 'undefined' ? backdrop : createPortal(backdrop, document.body);
}

export function DetailsForm({ fields, initial = {}, submitLabel = 'Save Changes', onSave }) {
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    for (const field of fields) {
      const value = values[field.name];
      if (typeof value === 'string') values[field.name] = value.trim();
      if (field.required !== false && !values[field.name]) {
        setError(`Enter ${field.label.toLowerCase()}.`);
        return;
      }
    }
    setError(onSave(values) || '');
  }

  return <form className="cq-react-form" onSubmit={submit}>
    {fields.map(({ name, label, options, type = 'text', required = true, ...attributes }) =>
      <label key={name} className="cq-field"><span>{label}</span>
        {options ? <select className="cq-select" name={name} defaultValue={initial[name]} required={required}>
          {options.map(option => {
            const [value, text] = Array.isArray(option) ? option : [option, option];
            return <option key={value} value={value}>{text}</option>;
          })}
        </select> : type === 'textarea'
          ? <textarea className="cq-textarea" name={name} defaultValue={initial[name]} required={required} rows={3} {...attributes} />
          : <input className="cq-input" name={name} type={type} defaultValue={type === 'file' ? undefined : initial[name]} required={required} {...attributes} />}
      </label>
    )}
    {error && <div className="form-error show" role="alert">{error}</div>}
    <Button type="submit" kind="primary">{submitLabel}</Button>
  </form>;
}

export const Empty = ({ children }) => <p className="cq-react-empty">{children}</p>;

export function Confirm({ title, children, onClose, onConfirm, label = 'Delete' }) {
  return <Modal title={title} onClose={onClose}>
    <p>{children}</p>
    <div className="cq-actions cq-dialog-actions">
      <Button onClick={onClose}>Cancel</Button>
      <Button kind="danger" onClick={() => { onConfirm(); onClose(); }}>{label}</Button>
    </div>
  </Modal>;
}
