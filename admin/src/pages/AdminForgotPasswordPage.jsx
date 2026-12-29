import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await api.requestPasswordReset(email.trim());
      setMessage(result.message);
    } catch (err) {
      setError(err.message || 'Unable to request a password reset');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="riso-paper min-h-screen flex items-center justify-center p-4">
      <section className="riso-card w-full max-w-md rounded-3xl p-7 sm:p-8 border border-gold/40 space-y-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-magenta font-semibold">Admin access</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-wine">Reset your password</h1>
          <p className="mt-2 text-sm text-wine/70">Enter the email address registered to your administrator account.</p>
        </div>
        {error && <p role="alert" className="flex gap-2 rounded-xl bg-burgundy/10 p-3 text-sm text-burgundy"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
        {message && <p role="status" className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />{message}</p>}
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-xs uppercase tracking-wider text-wine/75">
            Admin email
            <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gold/35 bg-ivory px-4 py-3 text-sm normal-case tracking-normal" />
          </label>
          <button disabled={busy} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory disabled:opacity-60">
            <Mail className="h-4 w-4 text-gold-light" />{busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
        <Link to="/login" className="inline-flex items-center gap-2 text-sm text-burgundy hover:underline"><ArrowLeft className="h-4 w-4" />Back to sign in</Link>
      </section>
    </div>
  );
}
