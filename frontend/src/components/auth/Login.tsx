import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod/mini';
import { api, apiUnavailableReason, safeReturnTo, storeSession } from '../../services/api';
import { apiMessage, BrandMark, Notice } from '../common/Workspace';

const credentials = z.object({
  email: z.pipe(z.string().check(z.trim()), z.email('Enter a valid email address.')),
  password: z.string().check(z.minLength(1, 'Enter your password.')),
});

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { search } = useLocation();
  const query = new URLSearchParams(search);
  const returnTo = safeReturnTo(query.get('returnTo'));

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const parsed = credentials.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ username: parsed.data.email, password: parsed.data.password });
      const response = await api.post('/auth/login', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      storeSession(response.data);
      navigate(returnTo, { replace: true });
    } catch (error) {
      setError(apiMessage(error, apiUnavailableReason || 'Could not sign in. Check your connection and try again.'));
    } finally {
      setLoading(false);
    }
  }

  if (localStorage.getItem('token')) return <Navigate to={returnTo} replace />;

  return <div className="login-page">
    <header className="login-bar">
      <span className="brand"><BrandMark />SecureFlow</span>
    </header>
    <div className="login-grid">
      <section className="login-form-section">
        <div className="login-form">
          <div><h1>Sign in</h1><p className="muted">Use your organization’s SecureFlow account.</p></div>
          {query.has('expired') && <Notice>Your session ended. Sign in to return to your last view.</Notice>}
          {error && <div id="login-error"><Notice tone="error">{error}</Notice></div>}
          <form className="stack" onSubmit={handleLogin} aria-busy={loading}>
            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <input id="login-email" type="email" autoComplete="username" aria-describedby={error ? 'login-error' : undefined} autoCapitalize="none" spellCheck={false} required value={email} onChange={event => setEmail(event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="password-field">
                <input id="login-password" type={visible ? 'text' : 'password'} autoComplete="current-password" aria-describedby={error ? 'login-error' : undefined} required value={password} onChange={event => setPassword(event.target.value)} />
                <button type="button" className="button icon-button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(value => !value)}>
                  {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
            </div>
            <button id="login-submit" type="submit" className="button primary" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
          </form>
        </div>
      </section>
      <section className="login-intro">
        <svg className="desk-scene" viewBox="0 0 560 240" role="img" aria-label="An audit office in daylight: a window with blinds, light across the desk, and an open case file with a teal stamp">
          <rect className="desk-scene-window" x="28" y="14" width="176" height="104" />
          <rect className="desk-scene-slat" x="28" y="24" width="176" height="5" />
          <rect className="desk-scene-slat" x="28" y="44" width="176" height="5" />
          <rect className="desk-scene-slat" x="28" y="64" width="176" height="5" />
          <rect className="desk-scene-slat" x="28" y="84" width="176" height="5" />
          <rect className="desk-scene-desk" x="0" y="196" width="560" height="44" />
          <rect className="desk-scene-slat" x="0" y="196" width="560" height="2" />
          <g className="desk-light">
            <polygon className="desk-scene-light" points="70,118 150,118 250,196 170,196" />
            <polygon className="desk-scene-light-soft" points="180,118 214,118 314,196 280,196" />
          </g>
          <rect className="desk-scene-page" x="56" y="158" width="30" height="8" />
          <rect className="desk-scene-page" x="56" y="164" width="96" height="32" />
          <g transform="rotate(-3 250 196)">
            <rect className="desk-scene-page" x="190" y="152" width="120" height="44" />
            <rect className="desk-scene-rule" x="200" y="162" width="100" height="2" />
            <rect className="desk-scene-rule" x="200" y="172" width="100" height="2" />
            <rect className="desk-scene-rule" x="200" y="182" width="100" height="2" />
          </g>
          <g transform="rotate(2 370 196)">
            <rect className="desk-scene-page" x="310" y="150" width="120" height="46" />
            <rect className="desk-scene-rule" x="320" y="160" width="80" height="2" />
            <rect className="desk-scene-rule" x="320" y="170" width="80" height="2" />
            <g transform="rotate(-6 373 175)">
              <rect className="desk-scene-stamp" x="346" y="162" width="54" height="26" />
              <path className="desk-scene-stamp-check" d="M358 175 l6 6 l12 -13" />
            </g>
          </g>
          <rect className="desk-scene-page" x="396" y="150" width="140" height="13" />
          <rect className="desk-scene-page" x="404" y="163" width="140" height="13" />
        </svg>
        <h2>See what needs fixing</h2>
        <p className="muted">Check your cloud accounts, look over what the scans found, and save a fix to review.</p>
        <p className="login-watch">7 scanners check your accounts against CIS, NIST, PCI&nbsp;DSS, HIPAA and GDPR.</p>

      </section>
    </div>
    <footer className="login-footer">
      <Link className="text-link" to="/privacy">Data and privacy</Link>
      <Link className="text-link" to="/usage">Usage scope</Link>
    </footer>
  </div>;
}
