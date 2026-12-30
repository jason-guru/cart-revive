import { createHmac } from 'node:crypto';
import { addReminderUtm } from '../src/lib/reminder-utm.ts';

const [cartId, reminderId] = process.argv.slice(2);
const { WEBHOOK_SECRET, SITE_URL = 'http://localhost:8888' } = process.env;

const url = new URL(SITE_URL);
url.searchParams.set('cartrevive_restore', cartId);
url.searchParams.set('cartrevive_sig', createHmac('sha256', WEBHOOK_SECRET).update(`restore.${cartId}`).digest('hex'));
console.log((reminderId ? addReminderUtm(url, reminderId) : url).toString());
