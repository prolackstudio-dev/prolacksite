import { mkdir, writeFile, readFile, readdir, rename, rm } from 'node:fs/promises';
import { resolve, join, relative, isAbsolute, sep, basename } from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { isIP } from 'node:net';
import { business, serviceOptions } from './content.js';

const maxFile = 5 * 1024 * 1024;
const maxBody = 4 * maxFile + 65536;
const day = 86400_000;
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;

export class FormError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function inboxDirectory(path) {
  const target = resolve(path || './data');
  const rel = relative(resolve('public'), target);
  if (!(rel.startsWith('..' + sep) || isAbsolute(rel)) || target === resolve('.')) {
    throw new Error('DATA_DIR must be a dedicated private directory outside public/');
  }
  return target;
}

// Avoid trusting proxy headers on a directly exposed Node port.
export function limiter(trustProxy) {
  const clients = new Map();
  return req => {
    const header = req.headers['x-real-ip'];
    const ip = trustProxy && isIP(header || '') ? header : req.socket.remoteAddress;
    const now = Date.now();
    for (const [key, state] of clients) if (now >= state.until) clients.delete(key);
    if (!clients.has(ip) && clients.size < 10000) clients.set(ip, { count: 0, until: now + 900_000 });
    const client = clients.get(ip);
    if (!client || ++client.count > 10) {
      throw new FormError('Zu viele Versuche. Bitte versuchen Sie es in 15 Minuten erneut.', 429);
    }
  };
}

async function parseRequest(req) {
  const type = req.headers['content-type'] || '';
  if (!/^multipart\/form-data\s*;/i.test(type)) throw new FormError('Ungültiges Formularformat.', 415);
  const large = () => new FormError('Die Anhänge sind zu groß. Bitte senden Sie maximal 4 Fotos mit je 5 MB.', 413);
  if (Number(req.headers['content-length']) > maxBody) throw large();
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxBody) throw large();
    chunks.push(chunk);
  }
  try {
    return await new Response(Buffer.concat(chunks), { headers: { 'content-type': type } }).formData();
  } catch {
    throw new FormError('Die Formulardaten sind unvollständig.');
  }
}

// Never use client file names, MIME headers or input values to construct paths.
function imageExtension(bytes) {
  if (bytes.length < 24) return null;
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 &&
      bytes.at(-2) === 255 && bytes.at(-1) === 217) return 'jpg';
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) &&
      bytes.toString('ascii', 12, 16) === 'IHDR') return 'png';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
    && ['VP8 ', 'VP8L', 'VP8X'].includes(bytes.toString('ascii', 12, 16))) return 'webp';
  return null;
}

async function validate(form) {
  function field(key, max, optional = false) {
    const value = form.get(key) ?? '';
    if (typeof value !== 'string' || value.length > max || (!optional && !value.trim()) ||
        /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) {
      throw new FormError('Bitte prüfen Sie die erforderlichen Angaben.');
    }
    return value.trim();
  }
  const fields = {
    name: field('name', 100), phone: field('phone', 32), email: field('email', 160, true),
    car: field('car', 100), service: field('service', 60), message: field('message', 2500),
  };
  if (!/^\+?[0-9 ()./-]+$/.test(fields.phone) || fields.phone.replace(/\D/g, '').length < 6) {
    throw new FormError('Bitte prüfen Sie Ihre Telefonnummer.');
  }
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    throw new FormError('Bitte prüfen Sie Ihre E-Mail-Adresse.');
  }
  if (!serviceOptions.includes(fields.service)) throw new FormError('Bitte wählen Sie eine Leistung.');
  const images = [];
  for (const file of form.getAll('photos')) {
    if (file === '') continue; // An empty browser file input can arrive as a string.
    if (typeof file === 'string') throw new FormError('Ungültiger Anhang.');
    if (!file.name && !file.size) continue;
    if (file.size > maxFile || images.length >= 4) {
      throw new FormError('Maximal 4 Fotos mit je 5 MB sind möglich.', 413);
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = imageExtension(bytes);
    if (!ext) throw new FormError('Bitte verwenden Sie JPEG-, PNG- oder WebP-Bilder.');
    images.push({ name: `foto-${images.length + 1}.${ext}`, bytes });
  }
  return { fields, images };
}

function notify(binary, id) {
  // The message contains a generated reference only. The saved request is authoritative.
  const child = execFile(binary, ['-i', '--', business.email], { timeout: 15000 }, err => {
    if (err) console.error('Notification failed for request', id);
  });
  child.stdin.on('error', () => console.error('Notification unavailable for request', id));
  child.stdin.end(`To: ${business.email}\nSubject: Prolack Studio - neue Anfrage\n\nNeue Anfrage: ${id}\n`);
}

export async function receive(req, dir, sendmail) {
  const { fields, images } = await validate(await parseRequest(req));
  const id = randomUUID();
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const stage = join(dir, '.tmp-' + id);
  await mkdir(stage, { mode: 0o700 });
  try {
    const entry = { id, createdAt: new Date().toISOString(), ...fields, photos: images.map(img => img.name) };
    for (const image of images) await writeFile(join(stage, image.name), image.bytes, { mode: 0o600 });
    await writeFile(join(stage, 'anfrage.json'), JSON.stringify(entry, null, 2), { mode: 0o600 });
    await rename(stage, join(dir, id));
  } catch (error) {
    await rm(stage, { recursive: true, force: true });
    throw error;
  }
  if (sendmail) notify(sendmail, id);
  return id;
}

export async function entries(dir) {
  const files = await readdir(dir, { withFileTypes: true }).catch(err => {
    if (err.code === 'ENOENT') return [];
    throw err;
  });
  return files.filter(e => e.isDirectory() && uuid.test(e.name)).map(e => join(dir, e.name));
}

export async function purge(dir) {
  for (const folder of await entries(dir)) {
    let item;
    try {
      item = JSON.parse(await readFile(join(folder, 'anfrage.json'), 'utf8'));
    } catch {
      continue;
    }
    if (item?.id === basename(folder) && Date.parse(item.createdAt) < Date.now() - 30 * day) {
      await rm(folder, { recursive: true, force: true });
    }
  }
}
