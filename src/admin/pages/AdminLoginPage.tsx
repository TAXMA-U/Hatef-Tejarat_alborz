import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../auth/AdminAuth';
import { Spinner } from '../components/ui/LoadingState';

export default function AdminLoginPage() {
  const { session, signIn } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('owner@hatef.example');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (session) return <Navigate to="/admin" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || password.length < 4) {
      setError('Enter an email and a password of at least 4 characters.');
      return;
    }
    setLoading(true);
    const res = await signIn(email, password);
    setLoading(false);
    if (res.ok) navigate('/admin');
    else setError(res.error ?? 'Sign in failed.');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-main p-4" dir="ltr">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-card bg-navy-deep text-white">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01" />
            </svg>
          </div>
          <h1 className="font-serif text-2xl text-navy-deep">Admin Sign In</h1>
          <p className="mt-1 text-sm text-slate-gray">Hatef Tejarat Alborz Dashboard</p>
        </div>

        <form onSubmit={submit} className="card space-y-4 p-6">
          <div className="rounded-button border border-amber-300/60 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            Frontend demo only. This is not secure production authentication. Use any active demo account with a 4+ character password.
          </div>
          <div className="space-y-1">
            <label htmlFor="email" className="block text-xs font-semibold text-navy-deep">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              autoComplete="username"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="password" className="block text-xs font-semibold text-navy-deep">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? <Spinner className="text-white" /> : 'Sign In'}
          </button>
          <p className="text-center text-[11px] text-slate-gray">
            Demo accounts: owner@hatef.example, sara@hatef.example, m.karimi@hatef.example
          </p>
        </form>
      </div>
    </div>
  );
}