import { createHmac, randomBytes, randomUUID } from 'node:crypto';

const { STORE_ID, WEBHOOK_SECRET, API_URL = 'http://localhost:4000', TEST_TO_EMAIL } = process.env;
const flags = new Set(process.argv.slice(2));

console.log(TEST_TO_EMAIL);

const event = {
  id: randomUUID(),
  type: 'cart.updated',
  occurred_at_ms: Date.now(),
  cart: {
    id: randomBytes(16).toString('hex'),
    email: TEST_TO_EMAIL,
    consent: true,
    items: [{ product_id: 1, variation_id: 0, name: 'Blue Mug', quantity: 2, price: 18, image: null }],
    total: 36,
    utm: null,
  },
};

const body = JSON.stringify(event);
const timestamp = String(Math.floor(Date.now() / 1000) - (flags.has('--stale') ? 600 : 0));
const signature = createHmac('sha256', WEBHOOK_SECRET).update(`${timestamp}.${body}`).digest('hex');
const sentBody = flags.has('--tamper') ? body.replace('"total":36', '"total":1') : body;

async function send() {
  const response = await fetch(`${API_URL}/api/webhooks/woocommerce`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-cartrevive-store': STORE_ID,
      'x-cartrevive-timestamp': timestamp,
      'x-cartrevive-signature': signature,
    },
    body: sentBody,
  });
  console.log(response.status, await response.json());
}

await send();
if (flags.has('--repeat')) await send();
