import { useEffect, useState } from 'react';
import { api } from './api';

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api('/dashboard').then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading…</p>;
  const { stats, reminders, topMatches } = data;

  return (
    <>
      <h1>Hello, {user.name}</h1>
      <div className="grid">
        {Object.entries({ Total: stats.total, ...stats.byStatus, 'Success %': stats.successRate }).map(([k, v]) => (
          <div className="card stat" key={k}><b>{v}</b>{k}</div>
        ))}
      </div>
      <h2>Deadlines in the next 7 days</h2>
      {reminders.overdueCount > 0 && <p className="error">Missed deadlines: {reminders.overdueCount}</p>}
      {reminders.upcoming.length === 0 && <p>No upcoming deadlines.</p>}
      {reminders.upcoming.map((r) => (
        <p className="card" key={r._id}>{r.company}, {r.role} (days left: {r.daysLeft})</p>
      ))}
      <h2>Best skill matches</h2>
      {topMatches.length === 0 && <p>Add your skills and internships to see matches.</p>}
      {topMatches.map((m) => (
        <p className="card" key={m.id}>{m.company}, {m.role}: {m.match.percentage}% match</p>
      ))}
    </>
  );
}
