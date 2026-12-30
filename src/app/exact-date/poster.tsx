import { useLayoutEffect, useRef, type Ref } from "react";
import {
  clock,
  dayOfYear,
  describeWeather,
  formatDate,
  moonPhase,
  parseIsoDate,
} from "@/lib/exact-date/dates";
import type { NumberOne } from "@/lib/exact-date/events";
import type { DayWeather, Place } from "@/lib/exact-date/types";

export type PosterTheme = "dawn" | "noon" | "midnight";
export type PosterSize = "a4" | "8x10" | "a3";

export const SIZES: Record<PosterSize, { label: string; width: number; height: number }> = {
  a4: { label: "A4", width: 210, height: 297 },
  "8x10": { label: "8 × 10 in", width: 203.2, height: 254 },
  a3: { label: "A3", width: 297, height: 420 },
};

/** The poster is always laid out at this width, then scaled for preview and export. */
export const POSTER_WIDTH = 800;

export type PosterProps = {
  date: string;
  place: Place;
  headline: string;
  message: string;
  /** Minutes after midnight, if the exact time is known. */
  moment: number | null;
  weather: DayWeather | null;
  events: string[];
  /** Events from the days around the date; each line starts with its own date. */
  week: string[];
  born: string[];
  numberOne: NumberOne | null;
  paper: string;
  unit: "C" | "F";
  theme: PosterTheme;
  size: PosterSize;
  ref?: Ref<HTMLDivElement>;
};

export function Poster({ ref, ...props }: PosterProps) {
  const { date, place, weather, size, theme, unit } = props;
  const parts = parseIsoDate(date)!;
  const moon = moonPhase(date, place.longitude);
  const degrees = (c: number) => `${Math.round(unit === "F" ? c * 1.8 + 32 : c)}°${unit}`;
  const height = Math.round((POSTER_WIDTH * SIZES[size].height) / SIZES[size].width);
  const coordinates = `${Math.abs(place.latitude).toFixed(2)}° ${place.latitude < 0 ? "S" : "N"}, ${Math.abs(place.longitude).toFixed(2)}° ${place.longitude < 0 ? "W" : "E"}`;

  const hasEvents = props.events.length + props.week.length > 0;

  const facts: [string, string][] = [["The moon", `${moon.name}, ${Math.round(moon.illumination * 100)}% lit`]];
  if (props.numberOne) facts.push(["US number one", `“${props.numberOne.song}” by ${props.numberOne.artist}`]);
  if (props.paper) facts.push(["The local paper", props.paper]);
  facts.push(["The day itself", `Day ${dayOfYear(parts)} of ${parts.year}`]);

  // Long entries shrink the lower text a step at a time so nothing is ever cut off.
  const bodyRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const fit = () => {
      for (let scale = 1; scale >= 0.6; scale -= 0.04) {
        body.style.setProperty("--fit", scale.toFixed(2));
        if (body.scrollHeight <= body.clientHeight) break;
      }
    };
    fit();
    let active = true;
    document.fonts.ready.then(() => active && fit());
    return () => {
      active = false;
    };
  });

  return (
    <div
      ref={ref}
      className="poster"
      data-theme={theme}
      data-size={size}
      style={{ width: POSTER_WIDTH, height }}
    >
      <header className="poster-head">
        <p className="poster-place">
          {place.name}
          {place.country && place.country !== place.name ? `, ${place.country}` : ""}
        </p>
        <p className="poster-coords">{coordinates}</p>
      </header>

      <div className="poster-date">
        <span className="poster-day">{parts.day}</span>
        <div className="poster-date-side">
          <span className="poster-weekday">{formatDate(date, { weekday: "long" })}</span>
          <span className="poster-month">{formatDate(date, { month: "long" })}</span>
          <span className="poster-year">{parts.year}</span>
        </div>
        <Moon illumination={moon.illumination} waxing={moon.waxing} south={place.latitude < 0} />
      </div>

      {props.headline && <h2 className="poster-headline">{props.headline}</h2>}

      {weather && (
        <section className="poster-weather">
          <SkyStrip weather={weather} moment={props.moment} degrees={degrees} />
          <p className="poster-caption">
            {describeWeather(weather.code)}, {degrees(weather.min)} to {degrees(weather.max)}
            {weather.snowfall >= 0.5
              ? `, ${weather.snowfall.toFixed(1)} cm of snow`
              : weather.precipitation >= 0.5
                ? `, ${weather.precipitation.toFixed(1)} mm of rain`
                : ""}
            {weather.sunrise !== null && weather.sunset !== null
              ? `. Sunrise ${clock(weather.sunrise)}, sunset ${clock(weather.sunset)}.`
              : weather.daylight > 12
                ? ". The sun never set."
                : ". The sun never rose."}
          </p>
        </section>
      )}

      <div className="poster-body" ref={bodyRef}>
        {hasEvents && (
          <section className="poster-events">
            <EventColumn title="That same day" items={props.events} />
            <EventColumn title="That same week" items={props.week} />
          </section>
        )}
        <section className="poster-facts">
          <dl>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            {props.born.length > 0 && (
              <div>
                <dt>Also born this day</dt>
                {props.born.map((name, i) => (
                  <dd key={i}>{name}</dd>
                ))}
              </div>
            )}
          </dl>
        </section>
      </div>

      <footer className="poster-foot">
        {props.message && <p className="poster-message">{props.message}</p>}
        <p className="poster-credits">
          {[
            weather && "Weather: Open-Meteo, ERA5 reanalysis (CC BY 4.0)",
            (hasEvents || props.born.length > 0) && "Events adapted from Wikipedia (CC BY-SA 4.0)",
          ]
            .filter(Boolean)
            .join(". ")}
        </p>
      </footer>
    </div>
  );
}

function EventColumn({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </>
  );
}

function Moon({ illumination, waxing, south }: { illumination: number; waxing: boolean; south: boolean }) {
  // Lit half-disc plus an elliptical terminator. Mirrored when waning or seen from the south.
  const r = 34;
  const rx = Math.abs(1 - 2 * illumination) * r;
  const sweep = illumination > 0.5 ? 1 : 0;
  const lit = `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${rx} ${r} 0 0 ${sweep} 0 ${-r} Z`;
  return (
    <svg className="poster-moon" viewBox="-36 -36 72 72" aria-hidden="true">
      <circle r={r} className="moon-dark" />
      <path d={lit} className="moon-lit" transform={waxing === south ? "scale(-1 1)" : undefined} />
    </svg>
  );
}

const STRIP = { width: 688, height: 176, top: 40, bottom: 30 };

/** 24 hours of real daylight, with that day's real temperature drawn over it. */
function SkyStrip({
  weather,
  moment,
  degrees,
}: {
  weather: DayWeather;
  moment: number | null;
  degrees: (c: number) => string;
}) {
  const { width, height, top, bottom } = STRIP;
  const { hourly, sunrise, sunset } = weather;
  const low = Math.min(...hourly);
  const range = Math.max(Math.max(...hourly) - low, 1);
  const x = (minutes: number) => (minutes / 1440) * width;
  const y = (t: number) => height - bottom - ((t - low) / range) * (height - top - bottom);
  // Hold the last reading to midnight so the line reaches the right edge.
  const points = [...hourly, hourly[hourly.length - 1]].slice(0, 25).map((t, h) => [x(h * 60), y(t)]);
  const line = smooth(points);

  const pct = (minutes: number) => `${Math.min(100, Math.max(0, (minutes / 1440) * 100)).toFixed(2)}%`;
  const stops: [string, string][] =
    sunrise !== null && sunset !== null && sunset > sunrise
      ? [
          ["0%", "night"], [pct(sunrise - 75), "night"], [pct(sunrise), "dawn"], [pct(sunrise + 75), "day"],
          [pct(sunset - 75), "day"], [pct(sunset), "dusk"], [pct(sunset + 75), "night"], ["100%", "night"],
        ]
      : weather.daylight > 12
        ? [["0%", "dawn"], ["30%", "day"], ["70%", "day"], ["100%", "dusk"]]
        : [["0%", "night"], ["100%", "night"]];

  const dark = (minutes: number) =>
    sunrise !== null && sunset !== null
      ? minutes < sunrise - 35 || minutes > sunset + 35
      : weather.daylight < 12;

  let marker = null;
  if (moment !== null) {
    const hour = Math.floor(moment / 60);
    const next = hourly[Math.min(hour + 1, hourly.length - 1)];
    const at = hourly[Math.min(hour, hourly.length - 1)];
    const temperature = at + (next - at) * ((moment % 60) / 60);
    const mx = x(moment);
    const anchor: "start" | "end" | "middle" = mx < 90 ? "start" : mx > width - 90 ? "end" : "middle";
    marker = { mx, my: y(temperature), anchor, label: `${clock(moment)}, ${degrees(temperature)}` };
  }

  return (
    <svg className="sky" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daylight and temperature through the day">
      <defs>
        <linearGradient id="sky-gradient">
          {stops.map(([offset, tone], i) => (
            <stop key={i} offset={offset} className={`sky-${tone}`} />
          ))}
        </linearGradient>
        <linearGradient id="curve-gradient" gradientUnits="userSpaceOnUse" x1="0" x2={width}>
          {stops.map(([offset, tone], i) => (
            <stop key={i} offset={offset} className={tone === "night" ? "curve-night" : "curve-day"} />
          ))}
        </linearGradient>
      </defs>
      <rect width={width} height={height} fill="url(#sky-gradient)" />
      <path d={`${line} L${width} ${height} L0 ${height} Z`} className="sky-fill" />
      <path d={line} stroke="url(#curve-gradient)" className="sky-line" />
      {[0, 6, 12, 18].map((h) => (
        <text key={h} x={x(h * 60) + 10} y={height - 10} className="sky-hour" data-dark={dark(h * 60)}>
          {["Midnight", "6 am", "Noon", "6 pm"][h / 6]}
        </text>
      ))}
      {marker && (
        <g className="sky-marker" data-dark={dark(moment!)}>
          <line x1={marker.mx} x2={marker.mx} y1={30} y2={height} />
          <circle cx={marker.mx} cy={marker.my} r={6} />
          <text x={marker.mx} y={21} textAnchor={marker.anchor}>
            {marker.label}
          </text>
        </g>
      )}
    </svg>
  );
}

/** Monotone cubic interpolation (Fritsch–Carlson): smooth, and never overshoots a reading. */
function smooth(points: number[][]): string {
  const slopes = points.slice(1).map(([px, py], i) => (py - points[i][1]) / (px - points[i][0]));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1];
    const after = slopes[i];
    if (before === undefined) return after;
    if (after === undefined) return before;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return points.reduce((path, [px, py], i) => {
    if (i === 0) return `M${px} ${py}`;
    const [qx, qy] = points[i - 1];
    const third = (px - qx) / 3;
    return `${path} C${qx + third} ${qy + tangents[i - 1] * third} ${px - third} ${py - tangents[i] * third} ${px} ${py}`;
  }, "");
}
