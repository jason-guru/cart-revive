import {describe, expect, it} from 'vitest';
import { addReminderUtm } from './reminder-utm';

const REMINDER_ID = 'd0000000-0000-0000-0000-000000000001';

describe('addReminderUtm', () => {
    const link = new URL('https://shop.test/?cartrevive_restore=abc&cartrevive_sig=def');

    it('tags the link as a CartRevive reminder and names the reminder', () => {
        expect(Object.fromEntries(addReminderUtm(link, REMINDER_ID).searchParams)).toEqual({
            cartrevive_restore: 'abc',
            cartrevive_sig: 'def',
            utm_source: 'cartrevive',
            utm_medium: 'email',
            utm_campaign: 'cart_reminder',
            utm_content: REMINDER_ID,
        });
    });
    
    it('leaves the original link unchanged', () => {
        addReminderUtm(link, REMINDER_ID);
        expect(link.searchParams.has('utm_source')).toBe(false);
    });
});