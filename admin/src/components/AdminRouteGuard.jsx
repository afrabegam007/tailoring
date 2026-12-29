import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getAuthToken, setAuthToken, api } from '../services/api';

export default function AdminRouteGuard({ children }) {
  const [state, setState] = useState('checking');

  useEffect(() => {
    let active = true;
    if (!getAuthToken()) {
      setState('signed-out');
      return undefined;
    }
    api.getMe()
      .then(() => { if (active) setState('ready'); })
      .catch(() => {
        setAuthToken(null);
        if (active) setState('signed-out');
      });
    return () => { active = false; };
  }, []);

  if (state === 'checking') {
    return <div className="riso-paper min-h-screen flex items-center justify-center text-sm text-wine/70">Verifying admin session…</div>;
  }
  return state === 'ready' ? children : <Navigate to="/login" replace />;
}
