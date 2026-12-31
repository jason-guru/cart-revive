const NOTICES = {
    login: 'Wrong email or password.',
    unconfirmed: 'Your email isn’t confirmed yet. Click the link in the email we sent you, then log in.',
    signup: 'Could not create the account.',
    email_limit: 'We can’t send any more confirmation emails right now. Please try again later.',
    check_email: 'Check your email and click the link to confirm your account. Already have an account? Log in instead.',
} as const;

export type NoticeCode = keyof typeof NOTICES;

type AuthFailure = { code?: string };

export function logInNotice(error: AuthFailure): NoticeCode {
    return error.code === 'email_not_confirmed' ? 'unconfirmed' : 'login';
}

export function signUpNotice(error: AuthFailure): NoticeCode {
    return error.code === 'over_email_send_rate_limit' ? 'email_limit' : 'signup';
}

export function noticeMessage(code: string | string[] | undefined): string | null {
    if (typeof code !== 'string' || !Object.hasOwn(NOTICES, code)) return null;
    return NOTICES[code as NoticeCode];
}
