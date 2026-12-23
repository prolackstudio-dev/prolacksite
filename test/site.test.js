import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { mkdtemp, rm, readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { once } from 'node:events';
import { createApp, siteOrigin } from '../src/app.js';
import { services, servicePath } from '../src/content.js';
import { inboxDirectory, entries, purge, limiter } from '../src/inbox.js';

const origin = 'https://workshop.example';
let dataDir, server, base;

before(async () => {
  dataDir = await mkdtemp(resolve('.tmp-test-'));
  server = createApp({ origin, dataDir });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  server?.close();
  if (dataDir) await rm(dataDir, { recursive: true, force: true });
});

async function get(path) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  return response.text();
}
const paths = ['/', ...services.map(servicePath)];

test('SEO configuration is explicit and independent of the requesting host', () => {
  assert.equal(siteOrigin(undefined, 3456, false), 'http://localhost:3456');
  assert.equal(siteOrigin(origin + '/', 443, true), origin);
  for (const bad of [undefined, 'http://insecure.example', 'https://test.example/path', 'https://a:b@domain.test']) {
    assert.throws(() => siteOrigin(bad, 443, true));
  }
  assert.throws(() => inboxDirectory('./public/images'));
});

test('sitemap lists exactly the seven indexable pages, without query strings', async () => {
  const robots = await get('/robots.txt');
  assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'));
  const sitemap = await get('/sitemap.xml');
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), paths.map(p => origin + p));
  for (const path of ['/danke', '/impressum', '/datenschutz']) {
    assert.match(await get(path), /content="noindex,follow"/);
  }
});

test('server HTML has unique titles, descriptions, canonical URLs, H1 and structured data', async () => {
  const titles = new Set(), descriptions = new Set();
  for (const path of paths) {
    const body = await get(path);
    assert.ok(body.includes('<html lang="de">'));
    assert.equal(body.match(/<h1[\s>]/g)?.length, 1, path);
    assert.ok(body.includes(`rel="canonical" href="${origin}${path}"`));
    titles.add(body.match(/<title>(.+?)<\/title>/)[1]);
    descriptions.add(body.match(/<meta name="description" content="(.+?)"/)[1]);
    const graph = JSON.parse(body.match(/application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
    assert.equal(graph[0]['@type'], 'AutoBodyShop');
    assert.equal(graph[0].address.addressLocality, 'Mülheim an der Ruhr');
    if (path !== '/') {
      assert.equal(graph[1].url, origin + path);
      assert.equal(graph[2]['@type'], 'BreadcrumbList');
    }
    assert.doesNotMatch(body, /Platzhalter|Demo:|Link ergänzen|ECHTES FOTO|localhost/);
  }
  assert.equal(titles.size, 7);
  assert.equal(descriptions.size, 7);
});

test('all local links, fragment identifiers and assets resolve', async () => {
  const pages = new Map(), files = new Set();
  for (const path of [...paths, '/impressum', '/datenschutz', '/danke']) pages.set(path, await get(path));
  for (const [path, body] of pages) {
    const ids = [...body.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, path);
    for (const [, ref] of body.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (!/^[#/]/.test(ref)) continue;
      const link = new URL(ref, origin + path);
      if (link.hash) assert.ok(pages.get(link.pathname)?.includes('id="' + link.hash.slice(1) + '"'), ref);
      if (!pages.has(link.pathname)) files.add(link.pathname);
    }
    for (const [, image] of body.matchAll(/(\/images\/[^ "]+) \d+w/g)) files.add(image);
  }
  for (const [, font] of (await get('/site.css')).matchAll(/url\('([^']+)'\)/g)) files.add(font);
  for (const path of files) {
    const res = await fetch(base + path, { method: 'HEAD' });
    assert.equal(res.status, 200, path);
    assert.ok(Number(res.headers.get('content-length')) > 0);
  }
  for (const { id, slug } of services) {
    assert.ok(pages.get('/').includes(`id="${id}"`));
    assert.ok(pages.get('/').includes(`data-slug="${slug}"`));
  }
});

test('compression, ETag, HEAD, redirects, missing pages and private data', async () => {
  const r = await fetch(base + '/', { headers: { 'Accept-Encoding': 'br' } });
  assert.equal(r.headers.get('content-encoding'), 'br');
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  await r.text();
  const cached = await fetch(base + '/', { headers: { 'If-None-Match': r.headers.get('etag') } });
  assert.equal(cached.status, 304);
  const head = await fetch(base + '/', { method: 'HEAD' });
  assert.equal(await head.text(), '');
  for (const [url, destination] of [['/index.html', '/'], ['/leistungen/smart-repair/', '/leistungen/smart-repair']]) {
    const result = await fetch(base + url, { redirect: 'manual' });
    assert.equal(result.status, 301);
    assert.equal(result.headers.get('location'), destination);
  }
  for (const path of ['/.env', '/data/', '/unknown', '/src/app.js', '/package.json', '/.git/config']) {
    const missing = await fetch(base + path);
    assert.equal(missing.status, 404);
    assert.match(await missing.text(), /noindex/);
  }
  assert.equal((await fetch(base + '/api/anfragen')).status, 405);
});

function contact(changes = {}) {
  const form = new FormData();
  const record = { name: 'Test Person', phone: '+49 0000 000000', car: 'Testwagen',
    service: 'Smart Repair', message: 'Test einer kleinen Delle', ...changes };
  for (const [key, value] of Object.entries(record)) form.set(key, value);
  return form;
}
function post(body, headers = {}) {
  return fetch(base + '/api/anfragen', {
    method: 'POST', redirect: 'manual', headers: { Origin: origin, Accept: 'application/json', ...headers }, body,
  });
}

test('photo submission is persisted privately, with generated filenames', async () => {
  const form = contact({ name: '  Test  ' });
  const image = await readFile('public/images/logo.webp');
  form.append('photos', new Blob([image], { type: 'image/webp' }), '../untrusted-name.php');
  const response = await post(form);
  assert.equal(response.status, 201);
  const { id } = await response.json();
  const folder = join(dataDir, id);
  const payload = JSON.parse(await readFile(join(folder, 'anfrage.json')));
  assert.equal(payload.name, 'Test');
  assert.deepEqual(payload.photos, ['foto-1.webp']);
  assert.deepEqual(await readFile(join(folder, payload.photos[0])), image);
  assert.equal((await fetch(base + '/data/' + id + '/anfrage.json')).status, 404);
});

test('non-JavaScript form submission uses a confirmation redirect', async () => {
  const form = contact();
  form.set('photos', new Blob([]), '');
  const r = await post(form, { Accept: 'text/html' });
  assert.equal(r.status, 303);
  assert.equal(r.headers.get('location'), '/danke');
});

test('rejects invalid fields, cross-origin submissions, disguised and oversized attachments', async () => {
  const initial = await readdir(dataDir);
  for (const changes of [{ name: '   ' }, { phone: 'abcdefg' }, { email: 'bad' }, { service: 'none' }]) {
    assert.equal((await post(contact(changes))).status, 400);
  }
  assert.equal((await post(contact(), { Origin: 'https://other.example' })).status, 403);
  const bad = contact();
  bad.append('photos', new Blob(['not a picture'], { type: 'image/jpeg' }), 'picture.jpg');
  assert.equal((await post(bad)).status, 400);
  const large = contact();
  large.append('photos', new Blob([new Uint8Array(5 * 1024 * 1024 + 1)]), 'oversize.png');
  assert.equal((await post(large)).status, 413);
  const many = contact();
  const photo = new Blob([await readFile('public/images/apple-touch-icon.png')]);
  for (let i = 0; i < 5; i++) many.append('photos', photo, 'foto.png');
  assert.equal((await post(many)).status, 413);
  assert.deepEqual(await readdir(dataDir), initial);
});

test('rate limit applies to a single client and cannot be bypassed via untrusted forwarding headers', () => {
  const check = limiter(false);
  const client = { socket: { remoteAddress: '127.0.0.1' }, headers: {} };
  for (let i = 0; i < 10; i++) check(client);
  client.headers['x-real-ip'] = '127.0.0.2';
  assert.throws(() => check(client), { status: 429 });
});

test('retention only removes expired request folders', async () => {
  const folder = join(dataDir, '00000000-0000-4000-8000-000000000001');
  const other = join(dataDir, 'keep');
  const old = new Date(Date.now() - 31 * 86400_000);
  const initial = await entries(dataDir);
  await mkdir(folder);
  await mkdir(other);
  await writeFile(join(folder, 'anfrage.json'), JSON.stringify({
    id: '00000000-0000-4000-8000-000000000001', createdAt: old,
  }));
  await purge(dataDir);
  assert.deepEqual(await entries(dataDir), initial);
  assert.ok((await readdir(dataDir)).includes('keep'));
});
