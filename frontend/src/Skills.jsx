import { useEffect, useState } from 'react';
import { api } from './api';

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const update = (request) =>
    request.then((d) => { setSkills(d.skills); setError(''); }).catch((e) => setError(e.message));

  useEffect(() => { update(api('/skills')); }, []);

  function add(e) {
    e.preventDefault();
    update(api('/skills', 'POST', { skills: text }));
    setText('');
  }

  return (
    <>
      <h1>My skills</h1>
      <form className="row" onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="React, Node.js, MongoDB" required />
        <button className="primary">Add skills</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="row">
        {skills.map((s) => (
          <button key={s} title="Remove" onClick={() => update(api('/skills/' + encodeURIComponent(s), 'DELETE'))}>{s} ✕</button>
        ))}
      </div>
    </>
  );
}
