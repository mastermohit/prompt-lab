const DAY = 86_400;

/** Fetches JSON with a timeout. Past dates never change, so responses are cached. */
export async function fetchJson<T>(url: URL, timeoutMs = 12_000): Promise<T> {
  const response = await fetch(url, {
    headers: { "User-Agent": "exact-date-print/1.0" },
    signal: AbortSignal.timeout(timeoutMs),
    next: { revalidate: 30 * DAY },
  });
  if (!response.ok) throw new Error(`${url.hostname} responded ${response.status}`);
  return (await response.json()) as T;
}

export const CACHE_HEADERS = {
  "Cache-Control": `public, max-age=${DAY}, s-maxage=${30 * DAY}`,
};

/**
 * Open-Meteo's free hosts are for non-commercial use. Set OPEN_METEO_API_KEY
 * (paid plan) before selling prints; requests then use the customer hosts.
 */
export function openMeteoUrl(service: "archive" | "geocoding", path: string): URL {
  const key = process.env.OPEN_METEO_API_KEY;
  const host = service === "archive" ? "archive-api.open-meteo.com" : "geocoding-api.open-meteo.com";
  const url = new URL(path, `https://${key ? "customer-" : ""}${host}`);
  if (key) url.searchParams.set("apikey", key);
  return url;
}
