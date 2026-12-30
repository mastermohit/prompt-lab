import { formatDate, parseIsoDate } from "./dates";
import type { Place, StoredEvent, YearData } from "./types";

/** Names used by the bundled data, keyed by ISO country code. */
const COUNTRY_NAMES: Record<string, string> = {
  IN: "India", US: "United States", GB: "United Kingdom", CA: "Canada", AU: "Australia",
  IE: "Ireland", NZ: "New Zealand", PK: "Pakistan", ZA: "South Africa", DE: "Germany",
  FR: "France", JP: "Japan", SG: "Singapore", IT: "Italy", ES: "Spain", PH: "Philippines",
  BD: "Bangladesh", LK: "Sri Lanka", NP: "Nepal", MY: "Malaysia",
};

export type EventOption = {
  id: string;
  group: "country" | "world" | "week" | "born" | "custom";
  text: string;
  sombre: boolean;
};

export type NumberOne = { song: string; artist: string };

export const MAX_EVENTS = 4;
export const MAX_BORN = 3;

async function load<T>(path: string): Promise<T | null> {
  const response = await fetch(path);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return (await response.json()) as T;
}

/** True when two entries describe the same event in different words. */
function similar(a: string, b: string): boolean {
  const words = (text: string) => new Set(text.toLowerCase().match(/\p{L}{4,}/gu) ?? []);
  const [x, y] = [words(a), words(b)];
  const shared = [...x].filter((word) => y.has(word)).length;
  return shared >= 0.5 * Math.max(1, Math.min(x.size, y.size));
}

export async function loadEvents(
  date: string,
  place: Place,
): Promise<{ options: EventOption[]; countryName: string | null }> {
  const { year } = parseIsoDate(date)!;
  const key = date.slice(5);
  const data = await load<YearData>(`/exact-date/${year}.json`);
  const countryName = COUNTRY_NAMES[place.countryCode] ?? null;
  const toOptions = (group: EventOption["group"], items: StoredEvent[] = []): EventOption[] =>
    items.map((item, i) => ({ id: `${group}-${i}`, group, text: item.t, sombre: item.s === 1 }));
  const local = (countryName && data?.countries[countryName]?.[key]) || [];
  const options = data
    ? [
        ...toOptions("country", local),
        ...toOptions(
          "world",
          data.world[key]?.filter((item) => !local.some((other) => similar(item.t, other.t))),
        ),
        ...nearby(data, date, countryName),
        ...toOptions("born", data.born[key]),
      ]
    : [];
  return { options, countryName };
}

/** Cheerful events from up to three days either side, each carrying its own date. */
function nearby(data: YearData, date: string, country: string | null): EventOption[] {
  const options: EventOption[] = [];
  for (const offset of [-1, 1, -2, 2, -3, 3]) {
    const iso = new Date(Date.parse(`${date}T00:00:00Z`) + offset * 86_400_000).toISOString().slice(0, 10);
    if (iso.slice(0, 4) !== date.slice(0, 4)) continue; // the next year's file is not loaded
    const key = iso.slice(5);
    const items = [...((country && data.countries[country]?.[key]) || []), ...(data.world[key] ?? [])];
    items
      .filter((item) => !item.s)
      .slice(0, 2)
      .forEach((item, i) =>
        options.push({
          id: `week-${offset}-${i}`,
          group: "week",
          text: `${formatDate(iso, { day: "numeric", month: "long" })}: ${item.t}`,
          sombre: false,
        }),
      );
  }
  return options.slice(0, 8);
}

/** Chooses gift-safe entries: local country, then the world, then the same week. */
export function defaultSelection(options: EventOption[]): string[] {
  const safe = options.filter((o) => !o.sombre);
  const events = safe.filter((o) => o.group !== "born").slice(0, MAX_EVENTS);
  const born = safe.filter((o) => o.group === "born").slice(0, MAX_BORN);
  return [...events, ...born].map((o) => o.id);
}

export async function loadNumberOne(date: string): Promise<NumberOne | null> {
  const data = await load<{ until: string; runs: [string, string, string][] }>(
    "/exact-date/number-ones.json",
  );
  if (!data || date < data.runs[0][0] || date > data.until) return null;
  const run = data.runs.findLast(([start]) => start <= date);
  return run ? { song: run[1], artist: run[2] } : null;
}
