import { describe, expect, it } from 'vitest';
import { logInNotice, noticeMessage, signUpNotice } from './notices';

describe('logInNotice', () => {
    it('tells an unconfirmed user to confirm their email', () => {
        expect(logInNotice({ code: 'email_not_confirmed' })).toBe('unconfirmed');
    });

    it('treats every other failure as wrong details', () => {
        expect(logInNotice({ code: 'invalid_credentials' })).toBe('login');
        expect(logInNotice({})).toBe('login');
    });
});

describe('signUpNotice', () => {
    it('explains the email limit', () => {
        expect(signUpNotice({ code: 'over_email_send_rate_limit' })).toBe('email_limit');
    });

    it('keeps the general message for every other failure', () => {
        expect(signUpNotice({ code: 'weak_password' })).toBe('signup');
        expect(signUpNotice({})).toBe('signup');
    });
});

describe('noticeMessage', () => {
    it('returns the text for a known code', () => {
        expect(noticeMessage('check_email')).toContain('Check your email');
    });

    it.each([undefined, 'unknown', 'constructor', ['login', 'signup']])('shows nothing for %s', (code) => {
        expect(noticeMessage(code)).toBeNull();
    });
});
