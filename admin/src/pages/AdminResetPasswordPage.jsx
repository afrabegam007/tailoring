import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

export default function AdminResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!token) return setError('This reset link is missing its token. Request a new link.');
    if (password !== confirm) return setError('Passwords do not match.');
    if (password.length < 12) return setError('Use at least 12 characters for the new password.');
    setBusy(true);
    try {
      const result = await api.resetPassword(token, password);
      setMessage(result.message);
      setPassword('');
      setConfirm('');
    } catch (err) {
      setError(err.message || 'This reset link is invalid or has expired.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="riso-paper min-h-screen flex items-center justify-center p-4">
      <section className="riso-card w-full max-w-md rounded-3xl p-7 sm:p-8 border border-gold/40 space-y-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-magenta font-semibold">Admin access</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-wine">Choose a new password</h1>
          <p className="mt-2 text-sm text-wine/70">Use 12 or more characters. Reset links expire after 30 minutes.</p>
        </div>
        {error && <p role="alert" className="flex gap-2 rounded-xl bg-burgundy/10 p-3 text-sm text-burgundy"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
        {message && <p role="status" className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />{message}</p>}
        {!message && <form onSubmit={submit} className="space-y-4">
          <label className="block text-xs uppercase tracking-wider text-wine/75">
            New password
            <div className="relative mt-1.5">
              <input type={showPassword ? 'text' : 'password'} required minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-gold/35 bg-ivory px-4 py-3 pr-12 text-sm normal-case tracking-normal" />
              <button type="button" onClick={() => setShowPassword((shown) => !shown)} className="absolute right-4 top-3 text-wine/60" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>
          </label>
          <label className="block text-xs uppercase tracking-wider text-wine/75">
            Confirm password
            <input type={showPassword ? 'text' : 'password'} required minLength={12} maxLength={128} autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gold/35 bg-ivory px-4 py-3 text-sm normal-case tracking-normal" />
          </label>
          <button disabled={busy || !token} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory disabled:opacity-60">
            <Lock className="h-4 w-4 text-gold-light" />{busy ? 'Updating…' : 'Update password'}
          </button>
        </form>}
        <Link to="/login" className="text-sm text-burgundy hover:underline">Back to sign in</Link>
      </section>
    </div>
  );
}
