import type { NextRequest } from "next/server";
import type { Place } from "@/lib/exact-date/types";
import { CACHE_HEADERS, fetchJson, openMeteoUrl } from "@/lib/exact-date/upstream";

type GeocodingResponse = {
  results?: {
    id: number;
    name: string;
    admin1?: string;
    country?: string;
    country_code?: string;
    latitude: number;
    longitude: number;
    timezone?: string;
  }[];
};

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2 || query.length > 80) {
    return Response.json({ error: "Type at least two letters of a place name." }, { status: 400 });
  }
  const url = openMeteoUrl("geocoding", "/v1/search");
  url.searchParams.set("name", query);
  url.searchParams.set("count", "6");
  url.searchParams.set("language", "en");
  try {
    const data = await fetchJson<GeocodingResponse>(url);
    const places: Place[] = (data.results ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      region: r.admin1 ?? "",
      country: r.country ?? "",
      countryCode: r.country_code ?? "",
      latitude: r.latitude,
      longitude: r.longitude,
      timezone: r.timezone ?? "UTC",
    }));
    return Response.json({ places }, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("Place search failed", error);
    return Response.json({ error: "Place search is unavailable. Try again shortly." }, { status: 502 });
  }
}
