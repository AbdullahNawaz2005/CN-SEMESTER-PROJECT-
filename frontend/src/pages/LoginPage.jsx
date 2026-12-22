import { login, getMe, setAccessToken } from '../api/client';
import { useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from '../components/Logo';
import Icon from '../components/Icon';

/**
 * Login page — Phase 6 full implementation.
 * Follows approved Stitch design 9f68511516ce47a791a8b9db2b5fa0cc.
 */
export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    
    lock.current = true; setBusy(true); setError('');
    try {
      const data = await login(email.trim(), password);
      const current = await getMe();
      setAccessToken(data.access_token, current, data.expires_in);
      navigate('/app', { replace: true });
    } catch (e) { setAccessToken(null); setError(e.message); }
    finally { lock.current = false; setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-between">
      {/* Header */}
      <header className="w-full px-6 sm:px-8 py-5 flex items-center justify-between border-b border-outline-variant/40 bg-surface">
        <Logo />
        <Link
          to="/app" onClick={() => setAccessToken(null)}
          className="text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
        >
          Continue as Guest
        </Link>
      </header>

      {/* Main Auth Card Container */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-8 shadow-sm">
          {/* Brand & Heading */}
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant/60 mb-4 text-primary">
              <Icon name="person" size={20} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-primary">
              Welcome back
            </h1>
            <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
              Sign in to access your saved troubleshooting history.
            </p>
          </div>

          {location.state?.expired && <p role="status" className="mb-4 text-sm">Your session expired. Please sign in again.</p>}
          {/* Form */}
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-primary mb-2"
              >
                Email Address
              </label>
              <input required disabled={busy}
                id="login-email"
                type="email" maxLength={254} autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-surface-container-low/70 border border-outline-variant rounded-lg text-sm text-primary placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-colors font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-primary mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input required disabled={busy}
                  id="login-password"
                  minLength={1} maxLength={128} autoComplete="current-password" type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 bg-surface-container-low/70 border border-outline-variant rounded-lg text-sm text-primary placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-colors font-mono pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'visibility' : 'visibility_off'} size={18} />
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 bg-primary-container text-on-primary rounded-lg font-mono text-sm font-medium hover:bg-charcoal transition-all shadow-sm cursor-pointer"
              >
                Sign In
              </button>
            </div>
            {busy && <p role="status">Signing in...</p>}
            {error && <p role="alert" className="text-error">{error}</p>}
          </form>

          {/* Footer Link within Card */}
          <div className="mt-6 pt-6 border-t border-outline-variant/40 text-center">
            <p className="text-sm text-on-surface-variant">
              Need an account?{' '}
              <Link
                to="/register"
                className="font-medium text-primary hover:text-secondary underline underline-offset-4 ml-1"
              >
                Create an Account
              </Link>
            </p>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full px-8 py-5 text-center text-xs text-on-surface-variant border-t border-outline-variant/30 bg-surface">
        <span className="font-mono">NETHELP</span>
      </footer>
    </div>
  );
}
