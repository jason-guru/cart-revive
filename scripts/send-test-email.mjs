const to = process.argv.slice(2);
const { MAILGUN_API_KEY, MAILGUN_DOMAIN, MAILGUN_API_URL, EMAIL_FROM } = process.env;

const form = new FormData();
form.set('from', `CartRevive test <${EMAIL_FROM}>`);
form.set('to', to);
form.set('subject', 'CartRevive test email');
form.set('text', 'If you can read this, Mailgun is set up.');

const response = await fetch(`${MAILGUN_API_URL}/v3/${MAILGUN_DOMAIN}/messages`, {
    method: 'POST',
    headers: { authorization: `Basic ${Buffer.from(`api:${MAILGUN_API_KEY}`).toString('base64')}`},
    body: form,
})

console.log(response.status, await response.text());