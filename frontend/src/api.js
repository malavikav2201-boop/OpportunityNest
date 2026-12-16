const BASE = 'http://localhost:5000/api';

// One place for all server calls: adds the login token and turns errors into messages.
export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) { localStorage.removeItem('token'); location.reload(); }
    throw new Error(data.message || data.error || 'Something went wrong');
  }
  return data;
}
