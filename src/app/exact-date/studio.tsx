"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { isSupportedDate, latestDate, MIN_YEAR, parseIsoDate, WEATHER_MIN_YEAR } from "@/lib/exact-date/dates";
import {
  defaultSelection,
  loadEvents,
  loadNumberOne,
  MAX_BORN,
  MAX_EVENTS,
  type EventOption,
  type NumberOne,
} from "@/lib/exact-date/events";
import type { DayWeather, Newspaper, Place } from "@/lib/exact-date/types";
import { exportPoster } from "./export";
import { Poster, POSTER_WIDTH, SIZES, type PosterSize, type PosterTheme } from "./poster";

const OCCASIONS = {
  birth: { label: "Birth", placeholder: "Asha", line: (n: string) => `The day ${n} was born` },
  wedding: { label: "Wedding", placeholder: "Asha and Dev", line: (n: string) => `The day ${n} were married` },
  opening: { label: "Business opening", placeholder: "Sharma & Sons", line: (n: string) => `The day ${n} opened its doors` },
  other: { label: "Something else", placeholder: "The day we met", line: (n: string) => n },
} as const;
type Occasion = keyof typeof OCCASIONS;

const THEMES: { id: PosterTheme; label: string }[] = [
  { id: "dawn", label: "Dawn" },
  { id: "noon", label: "Noon" },
  { id: "midnight", label: "Midnight" },
];

type Day = {
  date: string;
  place: Place;
  weather: DayWeather | null;
  options: EventOption[];
  countryName: string | null;
  numberOne: NumberOne | null;
  problems: string[];
};

async function getJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const response = await fetch(`${path}?${new URLSearchParams(params)}`);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error ?? "Request failed");
  return body as T;
}

export function Studio() {
  const [occasion, setOccasion] = useState<Occasion>("birth");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState<Place | null>(null);
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const [day, setDay] = useState<Day | null>(null);
  const [papers, setPapers] = useState<Newspaper[] | "loading" | "failed">([]);
  const [paper, setPaper] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState<PosterTheme>("dawn");
  const [size, setSize] = useState<PosterSize>("a4");
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [showSombre, setShowSombre] = useState(false);
  const [exporting, setExporting] = useState<"pdf" | "png" | null>(null);
  const [exportError, setExportError] = useState("");

  const posterRef = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);

  async function build(event: FormEvent) {
    event.preventDefault();
    if (!isSupportedDate(date)) {
      setFormError(`Choose a date from ${MIN_YEAR} up to about a week ago.`);
      return;
    }
    if (!place) {
      setFormError("Choose the place from the list of suggestions.");
      return;
    }
    setFormError("");
    setLoading(true);
    const id = ++requestId.current;
    const problems: string[] = [];
    const attempt = async <T,>(work: Promise<T>, fallback: T, problem: string) => {
      try {
        return await work;
      } catch {
        problems.push(problem);
        return fallback;
      }
    };
    const [weather, events, numberOne] = await Promise.all([
      attempt(
        getJson<{ weather: DayWeather | null }>("/api/exact-date/weather", {
          date,
          lat: String(place.latitude),
          lon: String(place.longitude),
          tz: place.timezone,
        }).then((r) => r.weather),
        null,
        "The weather records did not load. Press the button again to retry.",
      ),
      attempt(
        loadEvents(date, place),
        { options: [], countryName: null },
        "The events did not load. Press the button again to retry.",
      ),
      attempt(loadNumberOne(date), null, "The music chart did not load."),
    ]);
    if (id !== requestId.current) return;
    if (parseIsoDate(date)!.year < WEATHER_MIN_YEAR) {
      problems.push(`Weather records start in ${WEATHER_MIN_YEAR}, so this print has no daylight strip.`);
    }
    setDay({ date, place, weather, numberOne, problems, ...events });
    setSelected(defaultSelection(events.options));
    setUnit(place.countryCode === "US" ? "F" : "C");
    setPaper("");
    setPapers([]);
    setLoading(false);

    // The newspaper archive is slow, so it arrives after the print is on screen.
    if (place.countryCode === "US" && place.region && parseIsoDate(date)!.year <= 1963) {
      setPapers("loading");
      try {
        const { papers: found } = await getJson<{ papers: Newspaper[] }>("/api/exact-date/newspaper", {
          date,
          state: place.region,
          city: place.name,
        });
        if (id === requestId.current) setPapers(found);
      } catch {
        if (id === requestId.current) setPapers("failed");
      }
    }
  }

  const chosen = (...groups: EventOption["group"][]) =>
    (day?.options ?? [])
      .filter((o) => groups.includes(o.group) && selected.includes(o.id) && o.text.trim())
      .map((o) => o.text);

  function toggle(option: EventOption) {
    setSelected((now) =>
      now.includes(option.id) ? now.filter((id) => id !== option.id) : [...now, option.id],
    );
  }

  function edit(id: string, text: string) {
    setDay((d) => d && { ...d, options: d.options.map((o) => (o.id === id ? { ...o, text } : o)) });
  }

  function addOwn() {
    const id = `custom-${Date.now()}`;
    setDay((d) => d && { ...d, options: [...d.options, { id, group: "custom", text: "", sombre: false }] });
    setSelected((now) => [...now, id]);
  }

  async function download(format: "pdf" | "png") {
    if (!posterRef.current || !day) return;
    setExporting(format);
    setExportError("");
    try {
      const slug = [name, day.place.name, day.date]
        .join(" ")
        .normalize("NFKD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        // Browsers drop the whole name if it holds characters they cannot save.
        .replace(/[^a-z0-9]+/g, "-");
      await exportPoster(posterRef.current, size, format, slug.replace(/^-|-$/g, ""));
    } catch (error) {
      console.error(error);
      setExportError("The file could not be created. Try a smaller size, or use Chrome on a computer.");
    } finally {
      setExporting(null);
    }
  }

  const moment = /^\d{2}:\d{2}$/.test(time) ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : null;
  const headline = name.trim() ? OCCASIONS[occasion].line(name.trim()) : "";
  // Counted from ticks, not text, so an empty custom line still takes up a slot.
  const ticked = (day?.options ?? []).filter((o) => selected.includes(o.id));
  const bornCount = ticked.filter((o) => o.group === "born").length;
  const eventCount = ticked.length - bornCount;

  return (
    <main className="xd-main">
      <div className="xd-panel">
        <header className="xd-intro">
          <h1>Your Exact Date</h1>
          <p>One date and one place, printed with the real weather, daylight and news of that day.</p>
        </header>

        <form onSubmit={build} className="xd-form">
          <fieldset>
            <legend>What happened?</legend>
            <div className="xd-choices">
              {(Object.keys(OCCASIONS) as Occasion[]).map((key) => (
                <label key={key}>
                  <input type="radio" name="occasion" checked={occasion === key} onChange={() => setOccasion(key)} />
                  <span>{OCCASIONS[key].label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="xd-field">
            <span>{occasion === "other" ? "Headline" : occasion === "wedding" ? "Names" : "Name"}</span>
            <input
              value={name}
              maxLength={60}
              placeholder={OCCASIONS[occasion].placeholder}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
          </label>
          <div className="xd-row">
            <label className="xd-field">
              <span>Date</span>
              <input
                type="date"
                required
                min={`${MIN_YEAR}-01-01`}
                max={latestDate()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="xd-field">
              <span>Time, if known</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
          </div>
          <PlaceField value={place} onChange={setPlace} />
          {formError && <p className="xd-error" role="alert">{formError}</p>}
          <button className="xd-primary" disabled={loading}>
            {loading ? "Looking up the day…" : day ? "Update the print" : "Make the print"}
          </button>
        </form>

        {day && (
          <div className="xd-edit">
            {day.problems.map((problem) => (
              <p key={problem} className="xd-note" role="status">{problem}</p>
            ))}

            <section>
              <h2>What to print</h2>
              <p className="xd-hint">
                Pick up to {MAX_EVENTS} events and {MAX_BORN} birthdays. Click any chosen line to reword it.
              </p>
              <EventList
                title={day.countryName ? `In ${day.countryName}` : ""}
                options={day.options.filter((o) => o.group === "country")}
                {...{ selected, toggle, edit, showSombre }}
                full={eventCount >= MAX_EVENTS}
              />
              <EventList
                title="Around the world"
                options={day.options.filter((o) => o.group === "world")}
                {...{ selected, toggle, edit, showSombre }}
                full={eventCount >= MAX_EVENTS}
              />
              <EventList
                title="That same week"
                options={day.options.filter((o) => o.group === "week")}
                {...{ selected, toggle, edit, showSombre }}
                full={eventCount >= MAX_EVENTS}
              />
              <EventList
                title="Born the same day"
                options={day.options.filter((o) => o.group === "born")}
                {...{ selected, toggle, edit, showSombre }}
                full={bornCount >= MAX_BORN}
              />
              <EventList
                title="Your own"
                options={day.options.filter((o) => o.group === "custom")}
                {...{ selected, toggle, edit, showSombre }}
                full={eventCount >= MAX_EVENTS}
              />
              {day.options.length === 0 && (
                <p className="xd-hint">No events are on file for this exact day. Add your own line below.</p>
              )}
              <div className="xd-actions">
                <button type="button" onClick={addOwn} disabled={eventCount >= MAX_EVENTS}>Add your own line</button>
                {day.options.some((o) => o.sombre) && (
                  <label className="xd-check">
                    <input type="checkbox" checked={showSombre} onChange={(e) => setShowSombre(e.target.checked)} />
                    <span>Show sad or violent news too</span>
                  </label>
                )}
              </div>
            </section>

            {papers === "loading" && <p className="xd-hint" role="status">Searching local newspapers from that day…</p>}
            {papers === "failed" && (
              <p className="xd-note" role="status">The newspaper archive did not respond. The rest of the print is ready.</p>
            )}
            {Array.isArray(papers) && papers.length > 0 && (
              <section>
                <h2>Front pages from {day.place.region} that day</h2>
                <p className="xd-hint">
                  Open one to find a local story, then add it as your own line in your own words. Tick one to name it on the print.
                </p>
                <ul className="xd-papers">
                  {papers.map((p) => (
                    <li key={p.url}>
                      <a href={p.url} target="_blank" rel="noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element -- remote archive thumbnail */}
                        {p.thumbnail && <img src={p.thumbnail} alt="" loading="lazy" />}
                        <span>Read the front page</span>
                      </a>
                      <label className="xd-check">
                        <input
                          type="checkbox"
                          checked={paper === p.title}
                          onChange={(e) => setPaper(e.target.checked ? p.title : "")}
                        />
                        <span>
                          {p.title}
                          <small>{p.city}</small>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <label className="xd-field">
              <span>Message at the foot</span>
              <input
                value={message}
                maxLength={120}
                placeholder="With love from all of us"
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
          </div>
        )}
      </div>

      <div className="xd-stage">
        {day ? (
          <>
            <div className="xd-toolbar">
              <Segments label="Colour" value={theme} onChange={setTheme} options={THEMES} />
              <Segments
                label="Size"
                value={size}
                onChange={setSize}
                options={(Object.keys(SIZES) as PosterSize[]).map((id) => ({ id, label: SIZES[id].label }))}
              />
              <Segments
                label="Temperature"
                value={unit}
                onChange={setUnit}
                options={[{ id: "C", label: "°C" }, { id: "F", label: "°F" }]}
              />
              <div className="xd-downloads">
                <button className="xd-primary" onClick={() => download("pdf")} disabled={!!exporting}>
                  {exporting === "pdf" ? "Creating PDF…" : "Download PDF"}
                </button>
                <button onClick={() => download("png")} disabled={!!exporting}>
                  {exporting === "png" ? "Creating PNG…" : "Download PNG"}
                </button>
              </div>
            </div>
            {exportError && <p className="xd-error" role="alert">{exportError}</p>}
            <Preview size={size}>
              <Poster
                ref={posterRef}
                date={day.date}
                place={day.place}
                weather={day.weather}
                numberOne={day.numberOne}
                events={chosen("country", "world", "custom")}
                week={chosen("week")}
                born={chosen("born")}
                {...{ headline, message: message.trim(), moment, paper, unit, theme, size }}
              />
            </Preview>
          </>
        ) : (
          <div className="xd-empty">
            <p>Your print appears here.</p>
            <p>Weather goes back to 1940. News and birthdays go back to 1900.</p>
          </div>
        )}
      </div>
    </main>
  );
}

function Segments<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <div className="xd-segments" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Scales the fixed-width poster to the space available. */
function Preview({ size, children }: { size: PosterSize; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const node = ref.current!;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / POSTER_WIDTH)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const height = Math.round((POSTER_WIDTH * SIZES[size].height) / SIZES[size].width);
  return (
    <div ref={ref} className="xd-preview">
      <div className="xd-sheet" style={{ width: POSTER_WIDTH * scale, height: height * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: POSTER_WIDTH }}>{children}</div>
      </div>
    </div>
  );
}

function EventList({
  title,
  options,
  selected,
  toggle,
  edit,
  showSombre,
  full,
}: {
  title: string;
  options: EventOption[];
  selected: string[];
  toggle: (option: EventOption) => void;
  edit: (id: string, text: string) => void;
  showSombre: boolean;
  full: boolean;
}) {
  const visible = options.filter((o) => showSombre || !o.sombre || selected.includes(o.id));
  if (visible.length === 0) return null;
  return (
    <div className="xd-events">
      <h3>{title}</h3>
      <ul>
        {visible.map((o) => {
          const on = selected.includes(o.id);
          const short = o.text || "Your own line";
          return (
            <li key={o.id} data-on={on}>
              <input
                type="checkbox"
                checked={on}
                disabled={!on && full}
                onChange={() => toggle(o)}
                aria-label={`Print: ${short}`}
              />
              {on ? (
                <textarea
                  value={o.text}
                  maxLength={260}
                  rows={Math.max(2, Math.ceil(o.text.length / 42))}
                  placeholder="What happened that day, in your words"
                  aria-label={`Wording: ${short.slice(0, 60)}`}
                  onChange={(e) => edit(o.id, e.target.value)}
                />
              ) : (
                <p>{o.text}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PlaceField({ value, onChange }: { value: Place | null; onChange: (place: Place | null) => void }) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const q = query.trim();
    if (value || q.length < 2) return;
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const { places: found } = await getJson<{ places: Place[] }>("/api/exact-date/places", { q });
        if (!current) return;
        setPlaces(found);
        setActive(0);
        setOpen(true);
        setStatus(found.length ? "" : "No place found. Try the nearest town, spelled in English.");
      } catch (error) {
        if (current) setStatus((error as Error).message);
      }
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, value]);

  const describe = (p: Place) => [p.name, p.region, p.country].filter(Boolean).join(", ");
  function choose(p: Place) {
    onChange(p);
    setQuery(describe(p));
    setOpen(false);
    setStatus("");
  }
  const showing = open && !value && places.length > 0;

  return (
    <div className="xd-field xd-place">
      <label htmlFor="xd-place">Town or city</label>
      <input
        id="xd-place"
        role="combobox"
        aria-expanded={showing}
        aria-controls="xd-place-list"
        aria-activedescendant={showing ? `xd-place-${active}` : undefined}
        autoComplete="off"
        placeholder="Jaipur"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPlaces([]);
          onChange(null);
        }}
        onBlur={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!showing) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => (a + (e.key === "ArrowDown" ? 1 : places.length - 1)) % places.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            choose(places[active]);
          } else if (e.key === "Escape") setOpen(false);
        }}
      />
      {showing && (
        <ul id="xd-place-list" role="listbox">
          {places.map((p, i) => (
            <li
              key={p.id}
              id={`xd-place-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(p);
              }}
            >
              {describe(p)}
            </li>
          ))}
        </ul>
      )}
      {status && <p className="xd-hint" role="status">{status}</p>}
    </div>
  );
}
