import { beforeAll, describe, expect, it, vi } from 'vitest';
import { writeReminderCopy } from './reminder-copy';

vi.mock('server-only', () => ({}));

describe.skipIf(!process.env.RUN_LIVE)('writeReminderCopy against the real API', () => {
  beforeAll(() => process.loadEnvFile('.env.local'));

  it('writes copy for one cart', async () => {
    const result = await writeReminderCopy({
      storeName: 'Test shop',
      brandVoice: 'Warm and playful, short sentences.',
      itemNames: ['Blue Mug', 'Canvas Tote'],
    });
    console.log(result);
    expect(result.ok).toBe(true);
  }, 60_000);
});
