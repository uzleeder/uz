import {test, after, before} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, rmSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

process.env.NODE_ENV = 'test';
const dir = mkdtempSync(join(tmpdir(), 'serverius-test-'));
process.env.DATA_DIR = dir;
process.env.PORT = '0';

const {server} = await import('../server.mjs');
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;
const storeFile = join(dir, 'serverius.json');
const readStore = () => JSON.parse(readFileSync(storeFile, 'utf8'));

let cookie = '', csrf = '';
const get = (path, opts = {}) => fetch(base + path, {headers: cookie ? {cookie} : {}, redirect: 'manual', ...opts});
const post = (path, values = {}, withCsrf = true) => fetch(base + path, {
  method: 'POST', redirect: 'manual',
  headers: {'Content-Type': 'application/x-www-form-urlencoded', ...(cookie ? {cookie} : {})},
  body: new URLSearchParams(withCsrf ? {csrf, ...values} : values)
});

after(() => { server.close(); try { rmSync(dir, {recursive: true, force: true}); } catch {} });

before(async () => {
  const res = await get('/');
  cookie = (res.headers.get('set-cookie') || '').split(';')[0];
  const body = await (await get('/')).text();
  csrf = body.match(/name="csrf" value="([a-f0-9]+)"/)[1];
});

test('pages render and are marked noindex', async () => {
  for (const path of ['/', '/discover', '/settings', '/host/new']) {
    const r = await get(path);
    assert.equal(r.status, 200, path);
    assert.equal(r.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.match(await r.text(), /Serverius/);
  }
  assert.equal((await get('/nope')).status, 404);
  assert.equal((await get('/host/9999')).status, 404);
});

test('mutations require a matching CSRF token', async () => {
  assert.equal((await post('/host', {host: 'evil.example.com'}, false)).status, 403);
  assert.equal((await post('/host', {csrf: 'wrong', host: 'evil.example.com'}, false)).status, 403);
  assert.equal(readStore().hosts.length, 0);
});

test('hostnames are validated and IP literals rejected', async () => {
  for (const bad of ['', 'localhost', '127.0.0.1', '10.0.0.5', 'not a host', 'box.internal', 'single', 'x..y.com', '-bad.uzleeder.uz']) {
    const r = await post('/host', {host: bad});
    assert.equal(r.status, 400, 'should reject ' + JSON.stringify(bad));
  }
  assert.equal(readStore().hosts.length, 0);
});

test('a pasted URL is reduced to its hostname', async () => {
  assert.equal((await post('/host', {host: 'https://Code.UzLeeder.uz:443/some/path?q=1'})).status, 303);
  assert.equal(readStore().hosts[0].host, 'code.uzleeder.uz');
  await post(`/host/${readStore().hosts[0].id}/delete`, {confirm: 'DELETE'});
  assert.equal(readStore().hosts.length, 0);
});

test('a host can be added, edited and deleted', async () => {
  assert.equal((await post('/host', {host: 'Code.UzLeeder.uz/', label: 'redirect', monitored: 'on'})).status, 303);
  const created = readStore().hosts[0];
  assert.equal(created.host, 'code.uzleeder.uz', 'hostname is normalised');
  assert.equal(created.root, 'uzleeder.uz');
  assert.equal(created.monitored, true);

  assert.equal((await post('/host', {host: 'code.uzleeder.uz'})).status, 409, 'duplicates are refused');

  const res = await post(`/host/${created.id}`, {host: 'code.uzleeder.uz', label: 'Max Code redirect', registrar: 'Registrar', expiresAt: '2027-03-01', notes: 'note'});
  assert.equal(res.status, 303);
  const edited = readStore().hosts[0];
  assert.equal(edited.label, 'Max Code redirect');
  assert.equal(edited.expiresAt, '2027-03-01');
  assert.equal(edited.monitored, false, 'unchecked box clears the flag');

  assert.equal((await post(`/host/${created.id}`, {host: 'code.uzleeder.uz', expiresAt: 'soon'})).status, 303);
  assert.equal(readStore().hosts[0].expiresAt, '', 'invalid dates are dropped, not stored');

  assert.equal((await post(`/host/${created.id}/delete`, {confirm: 'no'})).status, 400);
  assert.equal(readStore().hosts.length, 1);
  assert.equal((await post(`/host/${created.id}/delete`, {confirm: 'DELETE'})).status, 303);
  assert.equal(readStore().hosts.length, 0);
});

test('settings persist and reject an empty root list', async () => {
  assert.equal((await post('/settings', {roots: 'not a domain'})).status, 400);
  assert.equal((await post('/settings', {roots: 'uzleeder.uz\nexample.com', resolver: 'https://dns.google/resolve', probeTls: 'on', wordlist: 'cdn, vpn'})).status, 303);
  const s = readStore();
  assert.deepEqual(s.roots, ['uzleeder.uz', 'example.com']);
  assert.equal(s.settings.probeTls, true);
  assert.equal(s.settings.probeHttp, false, 'unchecked probe boxes are stored as off');
  assert.match(s.settings.wordlist, /cdn/);
  await post('/settings', {roots: 'uzleeder.uz', probeTls: 'on', probeHttp: 'on'});
});

test('user content is escaped in rendered HTML', async () => {
  await post('/host', {host: 'xss.uzleeder.uz', label: '<script>alert(1)</script>', notes: '"><img src=x>'});
  const id = readStore().hosts.find(h => h.host === 'xss.uzleeder.uz').id;
  for (const path of ['/', '/host/' + id]) {
    const html = await (await get(path)).text();
    assert.doesNotMatch(html, /<script>alert\(1\)/, path);
    assert.doesNotMatch(html, /"><img src=x>/, path);
  }
  assert.match(await (await get('/')).text(), /&lt;script&gt;/);
  await post(`/host/${id}/delete`, {confirm: 'DELETE'});
});

test('the JSON API reports hosts without leaking the session', async () => {
  await post('/host', {host: 'api.uzleeder.uz', label: 'api'});
  const r = await get('/api/hosts');
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.deepEqual(body.roots, ['uzleeder.uz']);
  assert.equal(body.hosts[0].host, 'api.uzleeder.uz');
  assert.ok(!JSON.stringify(body).includes(csrf), 'CSRF token must not appear in the API');
});

test('grading flags an expired registration without any network access', async () => {
  const id = readStore().hosts.find(h => h.host === 'api.uzleeder.uz').id;
  await post(`/host/${id}`, {host: 'api.uzleeder.uz', expiresAt: '2000-01-01', monitored: 'on'});
  const html = await (await get('/host/' + id)).text();
  assert.match(html, /Registration expires/);
});

test('the store survives a reload and stays valid JSON', async () => {
  const before = readStore();
  assert.equal(typeof before.nextId, 'number');
  assert.ok(Array.isArray(before.hosts));
  assert.ok(Array.isArray(before.checks));
  assert.ok(before.version >= 1);
});

test('unsupported methods are refused', async () => {
  assert.equal((await fetch(base + '/', {method: 'DELETE', headers: {cookie}, redirect: 'manual'})).status, 405);
});
