import { useState } from 'react';

export default function AuthForm({ title, fields, button, onSubmit }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await onSubmit(Object.fromEntries(new FormData(e.target)));
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit}>
      <h2>{title}</h2>
      {fields.map(([name, type, label]) => (
        <p key={name}>
          <label>{label}<br /><input name={name} type={type} required /></label>
        </p>
      ))}
      <button disabled={busy} style={{ background: 'var(--primary)', color: 'white' }}>
        {button}
      </button>
      {message && <p>{message}</p>}
    </form>
  );
}