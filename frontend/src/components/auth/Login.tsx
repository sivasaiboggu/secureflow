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
        <img className="yard-photo" src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1600&q=80&auto=format&fit=crop" alt="Two workers in orange vests and hard hats checking steel rods on a building site" onError={event => { event.currentTarget.hidden = true; }} />
        <h2>See what needs <span className="accent-word">fixing</span></h2>
        <p className="muted">Check your cloud accounts, look over what the scans found, and save a fix to review.</p>
        <p className="login-watch">7 scanners check your accounts against CIS, NIST, PCI&nbsp;DSS, HIPAA and GDPR.</p>

      </section>
    </div>
    <footer className="login-footer">
      <span className="meta">Photo: Unsplash</span>
      <Link className="text-link" to="/about">About SecureFlow</Link>
      <Link className="text-link" to="/privacy">Data and privacy</Link>
      <Link className="text-link" to="/usage">Usage scope</Link>
    </footer>
  </div>;
}
