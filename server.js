import { createApp, siteOrigin } from './src/app.js';

const env = process.env;
const port = Number(env.PORT || 3000);
const host = env.HOST || '127.0.0.1';
const origin = siteOrigin(env.SITE_URL, port, env.NODE_ENV === 'production');
const server = createApp({
  origin, dataDir: env.DATA_DIR, sendmail: env.SENDMAIL_PATH, trustProxy: env.TRUST_PROXY === '1',
});
server.listen(port, host, () => console.log(`Prolack Studio · ${origin} (listening on ${host}:${port})`));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close());
