import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';
import { api, setAuthToken } from '../services/api';
import NinilaLogo from '../components/NinilaLogo';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.login({ email, password });
      setAuthToken(data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="riso-paper min-h-[calc(100vh-4.5rem)] flex items-center justify-center p-4">
      <div className="riso-card w-full max-w-md rounded-3xl p-8 border border-gold/40 space-y-6">
        <div className="text-center flex flex-col items-center">
          <NinilaLogo size="md" showWordmark={false} />
          <h1 className="font-serif text-3xl font-semibold text-wine mt-4">Atelier Admin Portal</h1>
          <p className="text-xs uppercase tracking-[0.2em] text-magenta mt-1">
            Ninila Designs • Sivakasi
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@niniladesigns.com"
              className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.2em] font-semibold hover:bg-wine transition-colors disabled:opacity-60"
          >
            <Lock className="w-3.5 h-3.5 text-gold-light" />
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
