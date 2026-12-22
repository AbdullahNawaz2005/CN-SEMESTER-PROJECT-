import { register, getMe, setAccessToken } from '../api/client';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import Icon from '../components/Icon';

/**
 * Registration page — Phase 6 full implementation.
 * Follows approved Stitch design 94599418c5764b108dc35dbbb203cc2c.
 */
export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const navigate = useNavigate();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    if (!name.trim()) { setError('Enter your name.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const data = await register(name.trim(), email.trim(), password);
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
              <Icon name="person_add" size={20} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-primary">
              Create your account
            </h1>
            <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
              Save your troubleshooting history across sessions.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-primary mb-2"
              >
                Full Name
              </label>
              <input required disabled={busy}
                id="register-name" maxLength={100} autoComplete="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 bg-surface-container-low/70 border border-outline-variant rounded-lg text-sm text-primary placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-colors font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-primary mb-2"
              >
                Email Address
              </label>
              <input required disabled={busy}
                id="register-email"
                type="email" maxLength={254} autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-surface-container-low/70 border border-outline-variant rounded-lg text-sm text-primary placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-colors font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-primary mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input required disabled={busy}
                  id="register-password"
                  minLength={12} maxLength={128} autoComplete="new-password" type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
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

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-xs font-mono font-semibold uppercase tracking-wider text-primary mb-2"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input required disabled={busy}
                  id="register-confirm-password"
                  minLength={12} maxLength={128} autoComplete="new-password" type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full px-3.5 py-2.5 bg-surface-container-low/70 border border-outline-variant rounded-lg text-sm text-primary placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-colors font-mono pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showConfirmPassword ? 'visibility' : 'visibility_off'} size={18} />
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 bg-primary-container text-on-primary rounded-lg font-mono text-sm font-medium hover:bg-charcoal transition-all shadow-sm cursor-pointer"
              >
                Create Account
              </button>
            </div>
            {busy && <p role="status">Signing in...</p>}
            {error && <p role="alert" className="text-error">{error}</p>}
          </form>

          {/* Footer Link within Card */}
          <div className="mt-6 pt-6 border-t border-outline-variant/40 text-center">
            <p className="text-sm text-on-surface-variant">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary hover:text-secondary underline underline-offset-4 ml-1"
              >
                Sign In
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
