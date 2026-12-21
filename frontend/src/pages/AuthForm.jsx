import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { validateAuth } from '../validators.js';
import Banners from '../components/Banner.jsx';

export default function AuthForm({ mode }) {
  const isSignup = mode === 'signup';
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setNotice(null);
    const found = validateAuth(form, { strict: isSignup });
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const payload = { email: form.email.trim(), password: form.password };
      if (isSignup) await register({ ...payload, name: form.name.trim() });
      else await login(payload);
      // The guest-only route redirects to /dashboard once authenticated.
    } catch (err) {
      setErrors(err.errors || {});
      setNotice({ id: 1, type: 'error', message: err.message });
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth-intro">
        <h1>Taskboard</h1>
        <p>Keep every task, its details and its due date in one place.</p>
      </div>
      <form className="panel" onSubmit={submit} noValidate>
        <h2>{isSignup ? 'Create your account' : 'Log in'}</h2>
        <Banners notices={notice ? [notice] : []} onDismiss={() => setNotice(null)} />
        {isSignup && (
          <div className="field">
            <label htmlFor="name">Name (optional)</label>
            <input id="name" autoComplete="name" value={form.name} onChange={set('name')} maxLength={60} />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} aria-invalid={Boolean(errors.email)} />
          <p className="field-error">{errors.email}</p>
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} aria-invalid={Boolean(errors.password)} />
          <p className="field-error">{errors.password}</p>
        </div>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}</button>
        <p className="switch">
          {isSignup ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}
        </p>
      </form>
    </main>
  );
}
