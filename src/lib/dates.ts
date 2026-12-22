/* Date helpers — everything is computed in San Francisco time. */

export const TRIP_START = '2026-12-26';
export const TRIP_END = '2027-01-10';
/** Midnight Dec 26 in San Francisco (PST, UTC-8). */
export const TRIP_START_MS = Date.parse('2026-12-26T00:00:00-08:00');

/** `?hoy=2027-01-02` overrides "today" (handy for demos & tests). */
export function overrideToday(): string | null {
  if (typeof location === 'undefined') return null;
  const o = new URLSearchParams(location.search).get('hoy');
  return o && /^\d{4}-\d{2}-\d{2}$/.test(o) ? o : null;
}

export function todayISO(now: Date = new Date()): string {
  const o = overrideToday();
  if (o) return o;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function daysBetween(fromISO: string, toISO: string): number {
  const a = Date.UTC(+fromISO.slice(0, 4), +fromISO.slice(5, 7) - 1, +fromISO.slice(8, 10));
  const b = Date.UTC(+toISO.slice(0, 4), +toISO.slice(5, 7) - 1, +toISO.slice(8, 10));
  return Math.round((b - a) / 86_400_000);
}

export type TripStatus =
  | { phase: 'before'; daysLeft: number }
  | { phase: 'during'; date: string; dayNumber: number }
  | { phase: 'after' };

export function tripStatus(today: string = todayISO()): TripStatus {
  if (today < TRIP_START) return { phase: 'before', daysLeft: daysBetween(today, TRIP_START) };
  if (today > TRIP_END) return { phase: 'after' };
  return { phase: 'during', date: today, dayNumber: daysBetween(TRIP_START, today) + 1 };
}

/** Real ISO weekday (0 = Sunday) of an ISO date. */
export function weekdayOf(iso: string): number {
  return new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))).getUTCDay();
}

export function countdownParts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}
