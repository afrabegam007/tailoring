import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { api, setAuthToken } from '../services/api';
import NinilaLogo from '../components/NinilaLogo';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setupMessage = location.state?.message || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.login({ email, password });
      setAuthToken(data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="riso-paper min-h-screen flex items-center justify-center p-4">
      <div className="riso-card w-full max-w-md rounded-3xl p-8 border border-gold/40 space-y-6">
        <div className="text-center flex flex-col items-center">
          <NinilaLogo size="md" showWordmark={false} />
          <h1 className="font-serif text-3xl font-semibold text-wine mt-4">Atelier Admin Portal</h1>
          <p className="text-xs uppercase tracking-[0.2em] text-magenta mt-1">
            Ninila Designs • Sivakasi
          </p>
        </div>

        {setupMessage && (
          <div role="status" className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {setupMessage}
          </div>
        )}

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
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 pr-12 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="-mt-9 mr-3 relative float-right text-wine/65"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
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
        <div className="space-y-2 text-center text-sm text-wine/70">
          <p>
            <Link to="/forgot-password" className="font-medium text-burgundy hover:underline">
              Forgot your password?
            </Link>
          </p>
          <p>
            Need an administrator account?{' '}
            <Link to="/setup" className="font-semibold text-burgundy hover:underline">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
