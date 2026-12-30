export const MIN_YEAR = 1900;
export const WEATHER_MIN_YEAR = 1940;

export type DateParts = { year: number; month: number; day: number };

/** Parses YYYY-MM-DD strictly, rejecting impossible dates such as 2001-02-29. */
export function parseIsoDate(value: string | null | undefined): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

/** The weather archive trails real time by about a week. */
export function latestDate(now = new Date()): string {
  return new Date(now.getTime() - 7 * 86_400_000).toISOString().slice(0, 10);
}

export function isSupportedDate(value: string | null | undefined): value is string {
  const parts = parseIsoDate(value);
  return !!parts && parts.year >= MIN_YEAR && value! <= latestDate();
}

export function formatDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

export function dayOfYear({ year, month, day }: DateParts): number {
  return (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86_400_000;
}

const SYNODIC_MONTH = 29.530588853;
const RAD = Math.PI / 180;

/**
 * Moon phase at about 9 pm local time on the date. Uses the Sun–Moon elongation
 * with the largest periodic terms (Meeus), good to well under a day.
 */
export function moonPhase(value: string, longitude = 0): {
  illumination: number;
  waxing: boolean;
  name: string;
} {
  const localEvening = 21 - longitude / 15;
  const jd = Date.parse(`${value}T00:00:00Z`) / 86_400_000 + 2440587.5 + localEvening / 24;
  const t = (jd - 2451545) / 36525;
  const d = 297.8501921 + 445267.1114034 * t;
  const m = (357.5291092 + 35999.0502909 * t) * RAD;
  const mp = (134.9633964 + 477198.8675055 * t) * RAD;
  const dr = d * RAD;
  const elongation =
    d +
    6.289 * Math.sin(mp) -
    2.1 * Math.sin(m) +
    1.274 * Math.sin(2 * dr - mp) +
    0.658 * Math.sin(2 * dr) +
    0.214 * Math.sin(2 * mp) +
    0.11 * Math.sin(dr);
  const angle = ((elongation % 360) + 360) % 360;
  const illumination = (1 - Math.cos(angle * RAD)) / 2;
  // One day either side of the exact phase counts as that phase.
  const near = (target: number) => {
    const diff = Math.abs(((angle - target + 540) % 360) - 180);
    return diff <= 360 / SYNODIC_MONTH;
  };
  let name: string;
  if (near(0)) name = "New moon";
  else if (near(90)) name = "First quarter";
  else if (near(180)) name = "Full moon";
  else if (near(270)) name = "Last quarter";
  else if (angle < 90) name = "Waxing crescent";
  else if (angle < 180) name = "Waxing gibbous";
  else if (angle < 270) name = "Waning gibbous";
  else name = "Waning crescent";
  return { illumination, waxing: angle < 180, name };
}

export function clock(minutes: number): string {
  const m = Math.round(minutes);
  const h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

export function describeWeather(code: number): string {
  if (code === 0) return "Clear skies";
  if (code <= 2) return "Mostly fair";
  if (code === 3) return "Overcast";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorms";
}

/** Offset from UTC in minutes at an instant, using the zone's history (DST included). */
function utcOffset(instant: number, timezone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(new Date(instant));
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const wall = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((wall - instant) / 60_000);
}

/** Epoch milliseconds for a wall-clock time on a date in a zone. */
export function zonedTime(date: string, minutes: number, timezone: string): number {
  const wall = Date.parse(`${date}T00:00:00Z`) + minutes * 60_000;
  const guess = wall - utcOffset(wall, timezone) * 60_000;
  return wall - utcOffset(guess, timezone) * 60_000;
}

/** Wall-clock minutes after midnight, or null when the instant falls on another date. */
export function minutesOnDate(instant: number, date: string, timezone: string): number | null {
  const wall = instant + utcOffset(instant, timezone) * 60_000;
  const minutes = Math.round((wall - Date.parse(`${date}T00:00:00Z`)) / 60_000);
  return minutes >= 0 && minutes < 1440 ? minutes : null;
}

export function isTimezone(value: string | null): value is string {
  if (!value) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
