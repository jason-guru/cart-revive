import { createHmac } from 'node:crypto';

const [messageId] = process.argv.slice(2);
const { UNSUBSCRIBE_SECRET, APP_URL = 'http://localhost:4000' } = process.env;

const url = new URL('/api/unsubscribe', APP_URL);
url.searchParams.set('m', messageId);
url.searchParams.set('t', createHmac('sha256', UNSUBSCRIBE_SECRET).update(`unsubscribe.${messageId}`).digest('hex'));
console.log(url.toString());
