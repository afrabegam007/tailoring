import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getAuthToken, setAuthToken, api } from '../services/api';

export default function AdminRouteGuard({ children }) {
  const [state, setState] = useState('checking');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    if (!getAuthToken()) {
      setState('signed-out');
      return undefined;
    }
    setState('checking');
    setError('');
    api.getMe()
      .then(() => { if (active) setState('ready'); })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403) {
          setAuthToken(null);
          setState('signed-out');
          return;
        }
        // Keep the token on transient network/server errors so a temporary
        // outage does not log the administrator out or show a blank screen.
        setError(err?.message || 'Unable to verify the admin session.');
        setState('error');
      });
    return () => { active = false; };
  }, [attempt]);

  if (state === 'checking') {
    return <div className="riso-paper min-h-screen flex items-center justify-center text-sm text-wine/70">Verifying admin session…</div>;
  }

  if (state === 'error') {
    return (
      <div className="riso-paper min-h-screen flex items-center justify-center p-4">
        <div className="riso-card w-full max-w-md rounded-3xl border border-gold/40 p-8 text-center space-y-4">
          <h1 className="font-serif text-2xl font-semibold text-wine">Unable to reach the admin server</h1>
          <p className="text-sm text-wine/70">{error}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
              className="rounded-full bg-burgundy px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => { setAuthToken(null); setState('signed-out'); }}
              className="rounded-full border border-burgundy/35 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-burgundy"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return state === 'ready' ? children : <Navigate to="/login" replace />;
}
