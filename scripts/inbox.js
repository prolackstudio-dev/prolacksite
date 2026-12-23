import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { entries, inboxDirectory } from '../src/inbox.js';

const folders = await entries(inboxDirectory(process.env.DATA_DIR));
const list = await Promise.all(folders.map(async folder => {
  const request = JSON.parse(await readFile(join(folder, 'anfrage.json'), 'utf8'));
  return { ...request, folder };
}));
if (!list.length) console.log('Keine Anfragen vorhanden.');
for (const item of list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
  console.log(JSON.stringify(item, null, 2));
}
