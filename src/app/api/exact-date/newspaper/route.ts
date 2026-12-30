import type { NextRequest } from "next/server";
import { isSupportedDate, parseIsoDate } from "@/lib/exact-date/dates";
import type { Newspaper } from "@/lib/exact-date/types";
import { CACHE_HEADERS, fetchJson } from "@/lib/exact-date/upstream";

/** Chronicling America holds almost nothing after 1963. */
const LAST_YEAR = 1963;

type LocResponse = {
  results: {
    title: string;
    date: string;
    id: string;
    location_city?: string[];
    image_url?: string[];
  }[];
};

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const date = params.get("date");
  const state = params.get("state")?.trim().toLowerCase() ?? "";
  const city = params.get("city")?.trim().toLowerCase() ?? "";
  if (!isSupportedDate(date) || !/^[a-z .]{2,40}$/.test(state)) {
    return Response.json({ error: "Invalid date or state." }, { status: 400 });
  }
  if (parseIsoDate(date)!.year > LAST_YEAR) return Response.json({ papers: [] });

  const url = new URL("https://www.loc.gov/collections/chronicling-america/");
  url.searchParams.set("dates", date);
  url.searchParams.set("fa", `location_state:${state}|number_page:0000000001`);
  url.searchParams.set("dl", "page");
  url.searchParams.set("fo", "json");
  url.searchParams.set("c", "100");
  url.searchParams.set("at", "results");
  try {
    const { results } = await fetchJson<LocResponse>(url, 20_000);
    const papers: Newspaper[] = results
      .filter((r) => r.date === date)
      .map((r) => ({
        // "Image 1 of The Miami times (Miami, Fla.), March 12, 1955" → "The Miami times"
        title: r.title.replace(/^Image \d+ of /, "").replace(/\s*[([].*$/, ""),
        city: r.location_city?.[0] ?? "",
        url: r.id.replace(/^http:/, "https:"),
        thumbnail: r.image_url?.find((u) => /\.jpg/.test(u)) ?? null,
      }))
      .sort((a, b) => Number(b.city === city) - Number(a.city === city))
      .slice(0, 6);
    return Response.json({ papers }, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("Newspaper lookup failed", error);
    return Response.json({ error: "The newspaper archive did not respond." }, { status: 502 });
  }
}
