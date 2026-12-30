export type Place = {
  id: number;
  name: string;
  region: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export type DayWeather = {
  /** Local temperature for each hour of the day, °C. */
  hourly: number[];
  max: number;
  min: number;
  precipitation: number;
  snowfall: number;
  code: number;
  /** Minutes after local midnight; null where the sun did not rise or set. */
  sunrise: number | null;
  sunset: number | null;
  /** Hours of daylight: tells midnight sun (24) from polar night (0). */
  daylight: number;
};

export type Newspaper = {
  title: string;
  city: string;
  url: string;
  thumbnail: string | null;
};

/** One entry from the bundled event data. `s: 1` marks it as sombre. */
export type StoredEvent = { t: string; s?: 1 };

/** public/exact-date/<year>.json, keyed by "MM-DD". */
export type YearData = {
  world: Record<string, StoredEvent[]>;
  born: Record<string, StoredEvent[]>;
  countries: Record<string, Record<string, StoredEvent[]>>;
};
