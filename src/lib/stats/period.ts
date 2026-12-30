export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

const DEFAULT_PERIOD: Period = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export function readPeriod(value: string | string[] | undefined) {
    const days = Number(value);
    return PERIODS.find((period) => period === days) ?? DEFAULT_PERIOD;
}

export function periodStart(days: Period, now: Date): string {
    return new Date(now.getTime() - days * DAY_MS).toISOString();
}