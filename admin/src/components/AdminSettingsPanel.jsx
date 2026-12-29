import React, { useState } from 'react';
import { KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import AdminAccountForm from './AdminAccountForm';

export default function AdminSettingsPanel() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError(''); setMessage('');
    if (password !== confirm) return setError('New passwords do not match.');
    setBusy(true);
    try {
      const result = await api.changeAdminPassword(currentPassword, password);
      setMessage(result.message);
      setCurrentPassword(''); setPassword(''); setConfirm('');
    } catch (err) { setError(err.message || 'Could not change password'); }
    finally { setBusy(false); }
  }

  return (
    <section className="riso-card max-w-2xl rounded-2xl border border-gold/30 p-5 sm:p-7">
      <p className="text-[10px] uppercase tracking-[0.2em] text-magenta">Administrator account</p>
      <h2 className="mt-1 font-serif text-2xl font-semibold text-wine">Admin Settings</h2>
      <p className="mt-1 text-sm text-wine/65">Change the password for your administrator account.</p>
      {error && <p role="alert" className="mt-4 flex gap-2 rounded-xl bg-burgundy/10 p-3 text-sm text-burgundy"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
      {message && <p role="status" className="mt-4 flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />{message}</p>}
      <form onSubmit={submit} className="mt-5 space-y-4">
        {[['Current password', currentPassword, setCurrentPassword, 'current-password'], ['New password', password, setPassword, 'new-password'], ['Confirm new password', confirm, setConfirm, 'new-password']].map(([label, value, setter, autoComplete]) => (
          <label key={label} className="block text-xs font-medium uppercase tracking-wider text-wine/75">{label}<input type="password" required minLength={label === 'Current password' ? undefined : 12} maxLength={128} autoComplete={autoComplete} value={value} onChange={(event) => setter(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gold/35 bg-ivory px-4 py-3 text-sm normal-case tracking-normal" /></label>
        ))}
        <button disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ivory disabled:opacity-60"><KeyRound className="h-4 w-4 text-gold-light" />{busy ? 'Updating…' : 'Change password'}</button>
      </form>
      <div className="mt-9 border-t border-gold/25 pt-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-magenta">Administrator access</p>
        <h3 className="mt-1 font-serif text-2xl font-semibold text-wine">Create another admin account</h3>
        <p className="mb-4 mt-1 text-sm text-wine/65">Only signed-in administrators can add another admin account.</p>
        <AdminAccountForm onCreate={api.createAdminAccount} buttonLabel="Create Admin Account" />
      </div>
    </section>
  );
}
