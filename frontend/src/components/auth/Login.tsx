import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod/mini';
import { api, apiUnavailableReason, safeReturnTo, storeSession } from '../../services/api';
import { apiMessage, BrandMark, Notice } from '../common/Workspace';
import { CaseFileField, CHOSEN_FIELD } from '../art/CaseFileField';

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
          <div><p className="eyebrow">SecureFlow console</p><h1>Sign in</h1><p className="muted">Use your organization’s SecureFlow account.</p></div>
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
        <CaseFileField {...CHOSEN_FIELD} />
        <svg className="desk-scene" viewBox="0 0 560 280" role="img" aria-label="An audit office in daylight: a window with blinds, light across the desk, and an open case file with a teal stamp">
          <rect className="desk-scene-window" x="24" y="12" width="190" height="118" />
          <rect className="desk-scene-slat" x="24" y="26" width="190" height="5" />
          <rect className="desk-scene-slat" x="24" y="48" width="190" height="5" />
          <rect className="desk-scene-slat" x="24" y="70" width="190" height="5" />
          <rect className="desk-scene-slat" x="24" y="92" width="190" height="5" />
          <rect className="desk-scene-slat" x="24" y="114" width="190" height="5" />
          <rect className="desk-scene-desk" x="0" y="214" width="560" height="66" />
          <rect className="desk-scene-slat" x="0" y="214" width="560" height="2" />
          <g className="desk-light">
            <polygon className="desk-scene-light" points="66,130 150,130 252,214 168,214" />
            <polygon className="desk-scene-light-soft" points="176,130 212,130 314,214 278,214" />
            <polygon className="desk-scene-shadow" points="118,214 146,214 186,280 158,280" />
            <polygon className="desk-scene-shadow" points="210,214 238,214 278,280 250,280" />
          </g>
          <g transform="rotate(-3 116 193)">
            <rect className="desk-scene-page" x="56" y="172" width="120" height="42" />
            <rect className="desk-scene-rule" x="66" y="182" width="100" height="2" />
            <rect className="desk-scene-rule" x="66" y="192" width="100" height="2" />
            <rect className="desk-scene-rule" x="66" y="202" width="72" height="2" />
          </g>
          <g transform="rotate(2 256 191)">
            <rect className="desk-scene-page" x="196" y="168" width="120" height="46" />
            <rect className="desk-scene-rule" x="206" y="178" width="100" height="2" />
            <rect className="desk-scene-rule" x="206" y="188" width="100" height="2" />
            <rect className="desk-scene-rule" x="206" y="198" width="80" height="2" />
            <g transform="rotate(-6 264 193)">
              <rect className="desk-scene-stamp" x="238" y="180" width="54" height="26" />
              <path className="desk-scene-stamp-check" d="M250 193 l6 6 l12 -13" />
            </g>
          </g>
          <rect className="desk-scene-page" x="344" y="178" width="140" height="12" />
          <rect className="desk-scene-page" x="352" y="192" width="140" height="12" />
          <rect className="desk-scene-page" x="360" y="206" width="140" height="12" />
          <rect className="desk-scene-page" x="180" y="206" width="42" height="4" transform="rotate(14 180 206)" />
        </svg>
        <h2>See what needs <span className="accent-word">fixing</span></h2>
        <p className="muted">Check your cloud accounts, look over what the scans found, and save a fix to review.</p>
        <p className="login-watch">7 scanners check your accounts against CIS, NIST, PCI&nbsp;DSS, HIPAA and GDPR.</p>

      </section>
    </div>
    <footer className="login-footer">
      <Link className="text-link" to="/about">About SecureFlow</Link>
      <Link className="text-link" to="/privacy">Data and privacy</Link>
      <Link className="text-link" to="/usage">Usage scope</Link>
    </footer>
  </div>;
}
