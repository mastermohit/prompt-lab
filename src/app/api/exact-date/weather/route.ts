import type { NextRequest } from "next/server";
import {
  isSupportedDate,
  isTimezone,
  minutesOnDate,
  parseIsoDate,
  WEATHER_MIN_YEAR,
  zonedTime,
} from "@/lib/exact-date/dates";
import type { DayWeather } from "@/lib/exact-date/types";
import { CACHE_HEADERS, fetchJson, openMeteoUrl } from "@/lib/exact-date/upstream";

type ArchiveResponse = {
  hourly: Record<
    "temperature_2m" | "precipitation" | "snowfall" | "weather_code",
    (number | null)[]
  > & { time: number[] };
  daily: { sunrise: number[]; sunset: number[]; daylight_duration: number[] };
};

const HOUR = 3_600_000;

function shiftDate(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 24 * HOUR).toISOString().slice(0, 10);
}

/**
 * Open-Meteo applies one present-day UTC offset to every date, which puts historical
 * summer times an hour out. So everything is requested in UTC, for the days either side,
 * and converted here with the zone's real history.
 */
function toLocalDay({ hourly, daily }: ArchiveResponse, date: string, timezone: string): DayWeather | null {
  const start = zonedTime(date, 0, timezone);
  const end = zonedTime(shiftDate(date, 1), 0, timezone);
  const first = hourly.time[0] * 1000;
  const temperatures: number[] = [];
  for (let hour = 0; hour < 24; hour++) {
    const position = (zonedTime(date, hour * 60, timezone) - first) / HOUR;
    const before = hourly.temperature_2m[Math.floor(position)];
    const after = hourly.temperature_2m[Math.ceil(position)];
    if (typeof before !== "number" || typeof after !== "number") return null;
    temperatures.push(before + (after - before) * (position % 1));
  }
  const inDay = hourly.time.flatMap((t, i) => (t * 1000 >= start && t * 1000 < end ? [i] : []));
  const values = (field: "precipitation" | "snowfall" | "weather_code") => inDay.map((i) => hourly[field][i] ?? 0);
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

  // The request always ends the day after, so the date itself is second to last.
  const daylight = daily.daylight_duration.at(-2)! / 3600;
  const polar = daylight <= 0 || daylight >= 24;
  const local = (times: number[]) =>
    polar ? null : (times.map((t) => minutesOnDate(t * 1000, date, timezone)).find((m) => m !== null) ?? null);

  // The day's sky: the heaviest rain or snow if any fell, otherwise the usual cloud cover.
  const codes = values("weather_code").sort((a, b) => a - b);
  const wet = codes[codes.length - 1] >= 45;
  return {
    hourly: temperatures.map((t) => Math.round(t * 10) / 10),
    max: Math.max(...temperatures),
    min: Math.min(...temperatures),
    code: wet ? codes[codes.length - 1] : codes[Math.floor(codes.length / 2)],
    precipitation: sum(values("precipitation")),
    snowfall: sum(values("snowfall")),
    sunrise: local(daily.sunrise),
    sunset: local(daily.sunset),
    daylight,
  };
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const date = params.get("date");
  const timezone = params.get("tz");
  const lat = Number(params.get("lat") || NaN);
  const lon = Number(params.get("lon") || NaN);
  if (!isSupportedDate(date) || !isTimezone(timezone) || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) {
    return Response.json({ error: "Invalid date or place." }, { status: 400 });
  }
  if (parseIsoDate(date)!.year < WEATHER_MIN_YEAR) {
    return Response.json({ weather: null }, { headers: CACHE_HEADERS });
  }
  // The archive's first day has no day before it.
  const from = date === `${WEATHER_MIN_YEAR}-01-01` ? date : shiftDate(date, -1);
  const url = openMeteoUrl("archive", "/v1/archive");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set("start_date", from);
  url.searchParams.set("end_date", shiftDate(date, 1));
  url.searchParams.set("hourly", "temperature_2m,precipitation,snowfall,weather_code");
  url.searchParams.set("daily", "sunrise,sunset,daylight_duration");
  url.searchParams.set("timezone", "GMT");
  url.searchParams.set("timeformat", "unixtime");
  try {
    const weather = toLocalDay(await fetchJson<ArchiveResponse>(url), date, timezone);
    return Response.json({ weather }, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("Weather lookup failed", error);
    return Response.json({ error: "Weather records could not be loaded." }, { status: 502 });
  }
}
