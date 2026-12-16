import { useState } from 'react';
import { api } from './api';

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    const form = Object.fromEntries(new FormData(e.target));
    try {
      const data = await api(isNew ? '/auth/register' : '/auth/login', 'POST', form);
      localStorage.setItem('token', data.token);
      onLogin(data.user);
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="narrow">
      <h1>OpportunityNest</h1>
      <p>Track every internship, deadline and skill in one place.</p>
      <form className="card" onSubmit={submit}>
        {isNew && <input name="name" placeholder="Name" minLength="2" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password (6+ characters)" minLength="6" required />
        {error && <p className="error">{error}</p>}
        <button className="primary">{isNew ? 'Create account' : 'Log in'}</button>
      </form>
      <button onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </main>
  );
}
