// End-to-end API test. Start the server first (npm run dev), then run:  npm test
const assert = require('node:assert/strict');

const BASE = process.env.API_URL || 'http://localhost:5000/api';
let passed = 0;
let failed = 0;

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch (e) { /* empty body */ }
  return { status: res.status, data };
}

async function test(name, fn) {
  try {
    await fn();
    console.log('  PASS', name);
    passed += 1;
  } catch (error) {
    console.log('  FAIL', name, '->', error.message);
    failed += 1;
  }
}

const dayFromNow = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

(async () => {
  const stamp = Date.now();
  const user = { name: 'Test Student', email: `student${stamp}@example.com`, password: 'secret123' };
  let token;
  let token2;
  let internshipId;

  console.log(`\nTesting ${BASE}\n`);

  console.log('Health');
  await test('health check returns ok', async () => {
    const r = await call('GET', '/health');
    assert.equal(r.status, 200);
    assert.equal(r.data.status, 'ok');
  });

  console.log('Authentication');
  await test('register fails when fields are missing', async () => {
    const r = await call('POST', '/auth/register', { email: user.email });
    assert.equal(r.status, 400);
  });
  await test('register fails for a short password', async () => {
    const r = await call('POST', '/auth/register', { ...user, password: '123' });
    assert.equal(r.status, 400);
  });
  await test('register succeeds and returns a token', async () => {
    const r = await call('POST', '/auth/register', user);
    assert.equal(r.status, 201);
    assert.ok(r.data.token);
    assert.equal(r.data.user.email, user.email);
    assert.equal(r.data.user.password, undefined);
    token = r.data.token;
  });
  await test('duplicate email is rejected', async () => {
    const r = await call('POST', '/auth/register', user);
    assert.equal(r.status, 409);
  });
  await test('login fails with a wrong password', async () => {
    const r = await call('POST', '/auth/login', { email: user.email, password: 'wrongpass' });
    assert.equal(r.status, 401);
  });
  await test('login succeeds with correct details', async () => {
    const r = await call('POST', '/auth/login', { email: user.email, password: user.password });
    assert.equal(r.status, 200);
    assert.ok(r.data.token);
  });
  await test('protected route rejects a missing token', async () => {
    const r = await call('GET', '/auth/me');
    assert.equal(r.status, 401);
  });
  await test('protected route rejects a bad token', async () => {
    const r = await call('GET', '/auth/me', null, 'not.a.token');
    assert.equal(r.status, 401);
  });
  await test('/auth/me returns the logged-in user', async () => {
    const r = await call('GET', '/auth/me', null, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.user.name, user.name);
  });

  console.log('Skills');
  await test('add skills (duplicates are ignored)', async () => {
    const r = await call('POST', '/skills', { skills: ['React', 'Node.js', 'Python', 'react'] }, token);
    assert.equal(r.status, 201);
    assert.deepEqual(r.data.skills, ['React', 'Node.js', 'Python']);
  });
  await test('adding an empty skills list fails', async () => {
    const r = await call('POST', '/skills', { skills: [] }, token);
    assert.equal(r.status, 400);
  });
  await test('remove a skill', async () => {
    const r = await call('DELETE', '/skills/python', null, token);
    assert.equal(r.status, 200);
    assert.deepEqual(r.data.skills, ['React', 'Node.js']);
  });

  console.log('Internships');
  await test('create fails without a company', async () => {
    const r = await call('POST', '/internships', { role: 'Intern' }, token);
    assert.equal(r.status, 400);
  });
  await test('create fails with an invalid status', async () => {
    const r = await call('POST', '/internships', { company: 'X', role: 'Y', status: 'Nope' }, token);
    assert.equal(r.status, 400);
  });
  await test('create fails with a negative stipend', async () => {
    const r = await call('POST', '/internships', { company: 'X', role: 'Y', stipend: -100 }, token);
    assert.equal(r.status, 400);
  });
  await test('create an internship (with skill match)', async () => {
    const r = await call('POST', '/internships', {
      company: 'Frigga Cloud Labs',
      role: 'Software Developer Intern',
      location: 'Remote',
      type: 'Remote',
      stipend: 10000,
      requiredSkills: ['react', 'node.js', 'mongodb', 'docker'],
      deadline: dayFromNow(3),
    }, token);
    assert.equal(r.status, 201);
    assert.equal(r.data.internship.status, 'Saved');
    assert.equal(r.data.internship.match.percentage, 50);
    assert.deepEqual(r.data.internship.match.missing, ['mongodb', 'docker']);
    internshipId = r.data.internship._id;
  });
  await test('list internships', async () => {
    const r = await call('GET', '/internships', null, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.total, 1);
  });
  await test('search by company name', async () => {
    const r = await call('GET', '/internships?search=frigga', null, token);
    assert.equal(r.data.total, 1);
    const none = await call('GET', '/internships?search=doesnotexist', null, token);
    assert.equal(none.data.total, 0);
  });
  await test('filter by status and type', async () => {
    const saved = await call('GET', '/internships?status=Saved&type=Remote', null, token);
    assert.equal(saved.data.total, 1);
    const applied = await call('GET', '/internships?status=Applied', null, token);
    assert.equal(applied.data.total, 0);
  });
  await test('invalid filter value returns 400', async () => {
    const r = await call('GET', '/internships?status=Banana', null, token);
    assert.equal(r.status, 400);
  });
  await test('get a single internship', async () => {
    const r = await call('GET', `/internships/${internshipId}`, null, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.internship.company, 'Frigga Cloud Labs');
  });
  await test('invalid id returns 400', async () => {
    const r = await call('GET', '/internships/123', null, token);
    assert.equal(r.status, 400);
  });
  await test('update an internship', async () => {
    const r = await call('PUT', `/internships/${internshipId}`, { stipend: 15000, notes: 'Strong fit' }, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.internship.stipend, 15000);
  });
  await test('reminders include the internship due in 3 days', async () => {
    const r = await call('GET', '/internships/reminders?days=7', null, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.upcoming.length, 1);
    assert.ok(r.data.upcoming[0].daysLeft >= 2 && r.data.upcoming[0].daysLeft <= 4);
  });
  await test('best matches endpoint works', async () => {
    const r = await call('GET', '/internships/matches', null, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.internships[0].match.percentage, 50);
  });
  await test('change status to Applied', async () => {
    const r = await call('PATCH', `/internships/${internshipId}/status`, { status: 'Applied' }, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.internship.status, 'Applied');
  });
  await test('invalid status is rejected', async () => {
    const r = await call('PATCH', `/internships/${internshipId}/status`, { status: 'Maybe' }, token);
    assert.equal(r.status, 400);
  });

  console.log('Dashboard');
  await test('dashboard shows correct statistics', async () => {
    const r = await call('GET', '/dashboard', null, token);
    assert.equal(r.status, 200);
    assert.equal(r.data.stats.total, 1);
    assert.equal(r.data.stats.byStatus.Applied, 1);
    assert.equal(r.data.stats.applicationsSent, 1);
    assert.equal(r.data.stats.skillsCount, 2);
  });

  console.log('Security and cleanup');
  await test("another user cannot see someone else's internship", async () => {
    const other = await call('POST', '/auth/register', {
      name: 'Other Student', email: `other${stamp}@example.com`, password: 'secret123',
    });
    token2 = other.data.token;
    const r = await call('GET', `/internships/${internshipId}`, null, token2);
    assert.equal(r.status, 404);
    const del = await call('DELETE', `/internships/${internshipId}`, null, token2);
    assert.equal(del.status, 404);
  });
  await test('delete an internship', async () => {
    const r = await call('DELETE', `/internships/${internshipId}`, null, token);
    assert.equal(r.status, 200);
    const again = await call('GET', `/internships/${internshipId}`, null, token);
    assert.equal(again.status, 404);
  });
  await test('unknown route returns 404 JSON', async () => {
    const r = await call('GET', '/nothing-here');
    assert.equal(r.status, 404);
  });

  console.log(`\nResult: ${passed} passed, ${failed} failed\n`);
  process.exit(failed > 0 ? 1 : 0);
})();
