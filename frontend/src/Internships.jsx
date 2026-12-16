import { useEffect, useState } from 'react';
import { api } from './api';

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
const TYPES = ['On-site', 'Remote', 'Hybrid'];
const Options = ({ list }) => list.map((o) => <option key={o}>{o}</option>);

export default function Internships() {
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState({ search: '', status: '', page: 1 });
  const [pages, setPages] = useState(1);
  const [editing, setEditing] = useState(null); // null = form closed, {} = new
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError('');
    return api('/internships?' + new URLSearchParams(filter))
      .then((d) => { setList(d.internships); setPages(d.pages); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  // Runs a change on the server, then refreshes the list.
  async function run(action) {
    setError('');
    try { await action(); await load(); return true; }
    catch (e) { setError(e.message); return false; }
  }

  async function save(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    const ok = await run(() =>
      editing._id ? api(`/internships/${editing._id}`, 'PUT', body) : api('/internships', 'POST', body));
    if (ok) setEditing(null);
  }

  const change = (key, value) => setFilter({ ...filter, page: 1, [key]: value });

  return (
    <>
      <h1>Internships</h1>
      <div className="row">
        <input placeholder="Search company, role, location" value={filter.search} onChange={(e) => change('search', e.target.value)} />
        <select value={filter.status} onChange={(e) => change('status', e.target.value)}>
          <option value="">All statuses</option><Options list={STATUSES} />
        </select>
        <button className="primary" onClick={() => setEditing({})}>Add internship</button>
      </div>
      {error && <p className="error">{error}</p>}

      {editing && (
        <form className="card" key={editing._id || 'new'} onSubmit={save}>
          <input name="company" placeholder="Company" defaultValue={editing.company} required />
          <input name="role" placeholder="Role" defaultValue={editing.role} required />
          <input name="location" placeholder="Location" defaultValue={editing.location} />
          <select name="type" defaultValue={editing.type}><Options list={TYPES} /></select>
          <input name="stipend" type="number" min="0" placeholder="Stipend" defaultValue={editing.stipend} />
          <input name="link" type="url" placeholder="Job link" defaultValue={editing.link} />
          <input name="requiredSkills" placeholder="Required skills (React, Node.js)" defaultValue={editing.requiredSkills?.join(', ')} />
          <label>Deadline <input name="deadline" type="date" defaultValue={editing.deadline?.slice(0, 10)} /></label>
          <select name="status" defaultValue={editing.status}><Options list={STATUSES} /></select>
          <textarea name="notes" placeholder="Notes" defaultValue={editing.notes} />
          <div className="row">
            <button className="primary">Save</button>
            <button type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <p>Loading...</p>}
      {!loading && !error && list.length === 0 && <p>No internships found. Use “Add internship” to create one.</p>}
      {list.map((i) => (
        <div className="card" key={i._id}>
          <b>{i.company}</b>, {i.role}
          <p>{i.type}{i.location && `, ${i.location}`}. Match {i.match.percentage}%
            {i.match.missing.length > 0 && `. Missing: ${i.match.missing.join(', ')}`}
            {i.deadline && `. Deadline ${i.deadline.slice(0, 10)}`}</p>
          <div className="row">
            <select value={i.status} onChange={(e) => run(() => api(`/internships/${i._id}/status`, 'PATCH', { status: e.target.value }))}>
              <Options list={STATUSES} />
            </select>
            <button onClick={() => setEditing(i)}>Edit</button>
            <button onClick={() => confirm('Delete this internship?') && run(() => api(`/internships/${i._id}`, 'DELETE'))}>Delete</button>
          </div>
        </div>
      ))}
      {pages > 1 && (
        <div className="row">
          <button disabled={filter.page <= 1} onClick={() => setFilter({ ...filter, page: filter.page - 1 })}>Previous</button>
          Page {filter.page} of {pages}
          <button disabled={filter.page >= pages} onClick={() => setFilter({ ...filter, page: filter.page + 1 })}>Next</button>
        </div>
      )}
    </>
  );
}
