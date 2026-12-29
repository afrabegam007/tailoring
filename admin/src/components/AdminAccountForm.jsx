import React, { useState } from 'react';
import { Eye, EyeOff, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';

function passwordStrength(value) {
  if (!value) return { score: 0, label: 'Enter a password' };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return { score, label: ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'][score] };
}

export default function AdminAccountForm({ onCreate, buttonLabel = 'Create Account', successMessage }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const strength = passwordStrength(form.password);

  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); }

  async function submit(event) {
    event.preventDefault();
    setError(''); setSuccess('');
    if (form.password.length < 8) return setError('Password must contain at least 8 characters.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    setBusy(true);
    try {
      const result = await onCreate({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
      setSuccess(result?.message || successMessage || 'Admin account created successfully.');
      setForm({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message || 'Could not create the admin account.');
    } finally { setBusy(false); }
  }

  const inputClass = 'mt-1.5 w-full rounded-xl border border-gold/35 bg-ivory px-4 py-3 text-sm normal-case tracking-normal outline-none focus:border-burgundy';

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <p role="alert" className="flex gap-2 rounded-xl border border-burgundy/20 bg-burgundy/10 p-3 text-sm text-burgundy"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
      {success && <p role="status" className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />{success}</p>}
      <label className="block text-xs font-medium uppercase tracking-wider text-wine/75">Full name<input required minLength={2} maxLength={120} autoComplete="name" value={form.name} onChange={(event) => update('name', event.target.value)} className={inputClass} /></label>
      <label className="block text-xs font-medium uppercase tracking-wider text-wine/75">Email address<input required type="email" maxLength={180} autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} className={inputClass} /></label>
      <label className="block text-xs font-medium uppercase tracking-wider text-wine/75">Phone number<input required type="tel" minLength={8} maxLength={24} pattern="\+?[0-9][0-9 ().-]{6,22}" title="Use 8 to 24 digits, with an optional leading +" autoComplete="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} className={inputClass} /></label>
      <label className="block text-xs font-medium uppercase tracking-wider text-wine/75">Password
        <span className="relative mt-1.5 block"><input required type={showPassword ? 'text' : 'password'} minLength={8} maxLength={128} autoComplete="new-password" value={form.password} onChange={(event) => update('password', event.target.value)} className={`${inputClass} pr-12`} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-4 text-wine/60" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span>
      </label>
      <div aria-live="polite" className="-mt-2">
        <div className="flex gap-1" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <span key={index} className={`h-1.5 flex-1 rounded-full ${index < strength.score ? (strength.score < 2 ? 'bg-rose-500' : strength.score < 4 ? 'bg-amber-500' : 'bg-emerald-600') : 'bg-wine/10'}`} />)}</div>
        <p className="mt-1 text-[11px] text-wine/60">Password strength: {strength.label}</p>
      </div>
      <label className="block text-xs font-medium uppercase tracking-wider text-wine/75">Confirm password<input required type={showPassword ? 'text' : 'password'} minLength={8} maxLength={128} autoComplete="new-password" value={form.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} className={inputClass} /></label>
      <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-wine disabled:opacity-60"><UserPlus className="h-4 w-4 text-gold-light" />{busy ? 'Creating account…' : buttonLabel}</button>
    </form>
  );
}
