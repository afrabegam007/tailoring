import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import NinilaLogo from '../components/NinilaLogo';
import AdminAccountForm from '../components/AdminAccountForm';
import { api } from '../services/api';

export default function AdminSetupPage() {
  const [available, setAvailable] = useState(null);
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    let active = true;
    api.getAdminSetupStatus()
      .then((result) => { if (active) setAvailable(Boolean(result.available)); })
      .catch((err) => { if (active) { setAvailable(false); setStatusError(err.message || 'Unable to check admin setup status.'); } });
    return () => { active = false; };
  }, []);

  const cardClass = 'riso-card w-full max-w-lg rounded-3xl border border-gold/40 p-6 sm:p-9';

  return (
    <div className="riso-paper min-h-screen flex items-center justify-center px-4 py-8">
      <main className={cardClass}>
        <div className="mb-6 flex flex-col items-center text-center">
          <NinilaLogo size="md" showWordmark={false} />
          <p className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-magenta"><ShieldCheck className="h-4 w-4 text-gold-dark" />Secure first administrator setup</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-wine sm:text-4xl">Create Admin Account</h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-wine/65">Set up the first Ninila Designs administrator account. This page closes after the account is created.</p>
        </div>
        {available === null ? <p role="status" className="py-8 text-center text-sm text-wine/65">Checking secure setup status…</p> : available ? (
          <AdminAccountForm onCreate={api.createFirstAdmin} buttonLabel="Create Admin Account" />
        ) : (
          <div className="space-y-4 text-center">
            <div className="rounded-2xl border border-gold/30 bg-ivory p-4 text-sm text-wine/75">{statusError || 'An administrator account already exists. Public setup is closed.'}</div>
            <Link to="/login" className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ivory"><LockKeyhole className="h-4 w-4 text-gold-light" />Go to admin login</Link>
          </div>
        )}
        <p className="mt-6 text-center text-sm text-wine/70">Already have an account? <Link to="/login" className="font-semibold text-burgundy hover:underline">Login</Link></p>
      </main>
    </div>
  );
}
