import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createApp, resolvePaths } from '../server.js';
import { backupData } from '../scripts/backup-data.js';

const SEED = JSON.parse(fs.readFileSync(new URL('../data.json', import.meta.url), 'utf8'));
let dir;
let server;
let base;

const req = (p, { method = 'GET', body, token, headers = {} } = {}) => {
  const h = { ...headers };
  if (token) h.authorization = `Bearer ${token}`;
  let payload = body;
  if (body && !(body instanceof FormData)) {
    h['content-type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  return fetch(base + p, { method, headers: h, body: payload });
};

const login = async () => (await (await req('/api/login', { method: 'POST', body: { password: 'secret-pass' } })).json()).token;

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vinola-'));
  const dist = path.join(dir, 'dist');
  fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(dist, 'index.html'), '<div id="root"></div>');
  fs.writeFileSync(path.join(dist, 'assets', 'app.js'), 'console.log(1)');
  const app = createApp({
    adminPassword: 'secret-pass',
    dataFile: path.join(dir, 'data', 'data.json'),
    uploadDir: path.join(dir, 'data', 'images'),
    seedFile: new URL('../data.json', import.meta.url).pathname,
    distDir: dist,
    trustProxy: true, // tests set X-Forwarded-For directly
  });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test('seeds data.json on first start and reports healthy', async () => {
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'data', 'data.json'), 'utf8')), SEED);
  const res = await req('/healthz');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
});

test('login issues a token; wrong password is rejected', async () => {
  assert.equal((await req('/api/login', { method: 'POST', body: { password: 'nope' }, headers: { 'x-forwarded-for': '10.9.9.9' } })).status, 401);
  const token = await login();
  assert.equal(token.length, 43);
  assert.equal((await req('/api/session', { token })).status, 200);
  assert.equal((await req('/api/session')).status, 401);
  await req('/api/logout', { method: 'POST', token });
  assert.equal((await req('/api/session', { token })).status, 401);
});

test('saving requires a session, validates and persists', async () => {
  assert.equal((await req('/api/data', { method: 'POST', body: SEED })).status, 401);
  const token = await login();
  assert.equal((await req('/api/data', { method: 'POST', body: { hero: {} }, token })).status, 400);
  const changed = { ...SEED, hero: { ...SEED.hero, title1: 'Changed' } };
  assert.equal((await req('/api/data', { method: 'POST', body: changed, token })).status, 200);
  assert.equal((await (await req('/api/data')).json()).hero.title1, 'Changed');
  assert.deepEqual(fs.readdirSync(path.join(dir, 'data')).filter((f) => f.endsWith('.tmp')), []);
});

test('uploads accept images/PDF only and are served from /images', async () => {
  const token = await login();
  const bad = new FormData();
  bad.append('file', new Blob(['hello'], { type: 'text/plain' }), 'x.txt');
  assert.equal((await req('/api/upload', { method: 'POST', body: bad, token })).status, 400);

  const good = new FormData();
  good.append('file', new Blob([Buffer.from('%PDF-1.4 test')], { type: 'application/pdf' }), 'cv.pdf');
  assert.equal((await req('/api/upload', { method: 'POST', body: good })).status, 401);
  const res = await req('/api/upload', { method: 'POST', body: good, token });
  const { url } = await res.json();
  assert.match(url, /^\/images\/file-\d+-[0-9a-f]{8}\.pdf$/);
  const served = await req(url);
  assert.equal(served.status, 200);
  assert.equal(await served.text(), '%PDF-1.4 test');
});

test('serves the SPA with caching rules and JSON 404 for unknown API routes', async () => {
  const admin = await req('/admin');
  assert.equal(admin.status, 200);
  assert.equal(admin.headers.get('cache-control'), 'no-cache');
  assert.match(await admin.text(), /id="root"/);
  assert.equal((await req('/assets/app.js')).headers.get('cache-control'), 'public, max-age=31536000, immutable');
  assert.equal((await req('/missing.png')).status, 404);
  const api = await req('/api/nope');
  assert.equal(api.status, 404);
  assert.deepEqual(await api.json(), { error: 'Not found' });
});

test('login rate limit is per visitor behind Cloudflare and cannot be bypassed with a spoofed header', async () => {
  const attempt = (xff, cf) =>
    req('/api/login', { method: 'POST', body: { password: 'nope' }, headers: { 'x-forwarded-for': xff, ...(cf && { 'cf-connecting-ip': cf }) } });
  // Requests from a Cloudflare edge: each visitor (CF-Connecting-IP) has its own budget.
  for (let i = 0; i < 10; i++) assert.equal((await attempt('104.16.0.1', '198.51.100.1')).status, 401);
  assert.equal((await attempt('104.16.0.1', '198.51.100.1')).status, 429);
  assert.equal((await attempt('104.16.0.1', '198.51.100.2')).status, 401);
  // Not from Cloudflare: a forged CF-Connecting-IP does not reset the limit.
  for (let i = 0; i < 10; i++) await attempt('203.0.113.7', `192.0.2.${i}`);
  assert.equal((await attempt('203.0.113.7', '192.0.2.200')).status, 429);
});

test('resolvePaths keeps everything under DATA_DIR', () => {
  const p = resolvePaths({ DATA_DIR: '/app/data' });
  assert.equal(p.dataFile, '/app/data/data.json');
  assert.equal(p.uploadDir, '/app/data/images');
});

test('backup copies data.json and keeps the newest N', () => {
  const backupDir = path.join(dir, 'backups');
  const dataFile = path.join(dir, 'data', 'data.json');
  for (let i = 0; i < 4; i++) backupData({ dataFile, backupDir, keep: 2, now: new Date(Date.UTC(2026, 0, 1 + i)) });
  assert.deepEqual(fs.readdirSync(backupDir).sort(), ['data-2026-01-03T00-00-00-000Z.json', 'data-2026-01-04T00-00-00-000Z.json']);
});
