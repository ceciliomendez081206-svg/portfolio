import { useState } from 'react';
import config from '../config.js';
import { Mail } from 'lucide-react';

export default function Feedback() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  async function submit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      const response = await fetch(config.feedback.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'feedback', name, email, message, website }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok || result?.ok !== true) {
        throw new Error(result?.error || 'Your feedback could not be sent.');
      }

      setMessage('');
      setWebsite('');
      setStatus({ type: 'success', message: 'Thanks — your feedback was sent.' });
    } catch (error) {
      setStatus({
        type: 'error',
        message: error instanceof Error
          ? `${error.message} Please try again.`
          : 'Your feedback could not be sent. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <button
        className="icon-btn"
        onClick={() => setOpen(true)}
        style={{ position: 'fixed', right: 18, bottom: 18, zIndex: 60 }}
        aria-label="Open feedback"
      >
        <Mail size={16} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 70 }}
        >
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)' }} onClick={() => setOpen(false)} />
          <form
            onSubmit={submit}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 18, width: 420, maxWidth: '94%' }}
          >
            <h3 style={{ marginBottom: 8 }}>Send feedback</h3>
            <div className="honeypot-field" aria-hidden="true">
              <label htmlFor="feedback-website">Leave this field empty</label>
              <input
                id="feedback-website"
                name="website"
                type="text"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <label htmlFor="feedback-name" style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>Name (optional)</label>
            <input id="feedback-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} style={{ width: '100%', padding: 8, marginBottom: 10, borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)' }} />
            <label htmlFor="feedback-email" style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>Email (optional)</label>
            <input id="feedback-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} style={{ width: '100%', padding: 8, marginBottom: 10, borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)' }} />
            <label htmlFor="feedback-message" style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>Message</label>
            <textarea id="feedback-message" value={message} onChange={(event) => setMessage(event.target.value)} rows={5} maxLength={2000} required style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)' }} />
            <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Sending...' : 'Send'}
              </button>
            </div>
            {status.message && (
              <p
                role={status.type === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                style={{ marginTop: 10, color: status.type === 'error' ? '#ff8181' : 'var(--mint)' }}
              >
                {status.message}
              </p>
            )}
          </form>
        </div>
      )}
    </>
  );
}
