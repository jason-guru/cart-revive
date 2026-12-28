import 'server-only';

const { MAILGUN_API_KEY, MAILGUN_DOMAIN, MAILGUN_API_URL, EMAIL_FROM } = process.env;

export type OutgoingEmail = {
    to: string,
    fromName: string,
    subject: string,
    text: string,
    html: string,
    headers?: Record<string, string>;
}

export class EmailSendError extends Error {
  readonly status: number;

  constructor(status: number, detail: string) {
    super(`Mailgun returned ${status}: ${detail}`);
    this.status = status;
  }
}

function fromAddress(name: string): string {
  return `"${name.replace(/[^\p{L}\p{N} .'&-]/gu, '')}" <${EMAIL_FROM}>`;
}

function mailgunForm(email: OutgoingEmail): FormData {
    const form = new FormData();
    form.set('from', fromAddress(email.fromName));
    form.set('to', email.to);
    form.set('subject', email.subject);
    form.set('text', email.text);
    form.set('html', email.html);
    form.set('o:tracking-clicks', 'no');
    if (process.env.EMAIL_TEST_MODE === 'true') form.set('o:testmode', 'yes');
    for (const [name, value] of Object.entries(email.headers ?? {})) form.set(`h:${name}`, value);
    return form;
}

export async function sendEmail(email: OutgoingEmail): Promise<string | null> {
    const url = `${MAILGUN_API_URL}/v3/${MAILGUN_DOMAIN}/messages`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { authorization: `Basic ${Buffer.from(`api:${MAILGUN_API_KEY}`).toString('base64')}`},
        body: mailgunForm(email)
    });
    if (!response.ok) throw new EmailSendError(response.status, await response.text());

    const result = (await response.json()) as { id?: string };
    return result.id ?? null;
}