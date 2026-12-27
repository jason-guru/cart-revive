import { createHmac } from 'node:crypto';

const [cartId] = process.argv.slice(2);
const { WEBHOOK_SECRET, SITE_URL = 'http://localhost:8888' } = process.env;

const url = new URL(SITE_URL);
url.searchParams.set('cartrevive_restore', cartId);
url.searchParams.set('cartrevive_sig', createHmac('sha256', WEBHOOK_SECRET).update(`restore.${cartId}`).digest('hex'));
console.log(url.toString());
