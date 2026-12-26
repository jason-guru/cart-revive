import { createHmac, timingSafeEqual } from "node:crypto";

export const MAX_CLOCK_SKEW_SECONDS = 300;

export function sign(secret: string, timestamp: string, body: string): string {
    return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

export function isFresh(timestamp: string, nowSeconds: number): boolean {
    const sent = Number(timestamp);
    return Number.isInteger(sent) && Math.abs(nowSeconds - sent) <= MAX_CLOCK_SKEW_SECONDS;
}

export function isValidSignature(secret: string, timestamp: string, body: string, signature: string): boolean {
    const expected = Buffer.from(sign(secret, timestamp, body), 'hex');
    const received = Buffer.from(signature, 'hex');
    return received.length === expected.length && timingSafeEqual(received, expected);
}