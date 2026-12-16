import { useEffect, useState } from 'react';
import { api } from './api';
import Auth from './Auth.jsx';
import Dashboard from './Dashboard.jsx';
import Internships from './Internships.jsx';
import Skills from './Skills.jsx';

const PAGES = { Dashboard, Internships, Skills };

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('Dashboard');
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    if (!loading) return;
    api('/auth/me').then((d) => setUser(d.user)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <main>Loading…</main>;
  if (!user) return <Auth onLogin={setUser} />;

  const Page = PAGES[page];
  const logout = () => { localStorage.removeItem('token'); setUser(null); setPage('Dashboard'); };

  return (
    <>
      <header>
        <strong>OpportunityNest</strong>
        <nav>
          {Object.keys(PAGES).map((p) => (
            <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button onClick={logout}>Log out</button>
        </nav>
      </header>
      <main><Page user={user} /></main>
    </>
  );
}
