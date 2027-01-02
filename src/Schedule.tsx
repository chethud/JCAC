import { MapLink } from "./VenueMap";
import { useState, useEffect, useRef } from "react";
import {
  CalendarDays,
  MapPin,
  Clock3,
  Heart,
  ArrowUpRight,
  Search,
  X,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import initial from "./uttarayana.json";
type Session = (typeof initial)[number] & {image?:string};
export const festivalDates = ["Friday", "Saturday", "Sunday", "Monday", "Tuesday"].map(
  (weekday, index) => ({
    short: weekday.slice(0, 3) + " " + (22 + index) + " Jan",
    full: weekday + ", " + (22 + index) + " January 2027",
    iso: "2027-01-" + (22 + index),
  }),
);
const arts = ["Dance", "Music", "Theatre", "Literature"];
const photos: Record<string, number[]> = {
  Dance: [24, 15, 19, 33],
  Music: [21, 23, 22, 27, 25],
  Theatre: [28, 31, 30, 20],
  Literature: [29, 16, 32, 34],
};
const photo = (art: string, index = 0) =>
  photos[art] ? "/images/" + photos[art][index % photos[art].length] + "-sm.webp" : "/brands/uttarayana-white.png";
export function sessionTime(r: Pick<Session,"from"|"until">) {
  if (!r.from) return "Throughout the day";
  return clock(r.from) + (r.until ? " – " + clock(r.until) : " onwards");
}
export function clock(v: string) {
  let [h, m] = v.split(":");
  return (+h % 12 || 12) + ":" + m + (+h < 12 ? " am" : " pm");
}
export default function Schedule({ rows = initial }: { rows?: Session[] }) {
  const [pass, admit] = useState("All"),
    [day, pick] = useState(() => new URLSearchParams(globalThis.location?.search).get("day")?.match(/^[1-5]$/)?.[0] || ""),
    [art, filter] = useState(""),
    [query, search] = useState(""),
    [venues, choose] = useState<string[]>([]),
    [saved, save] = useState<string[]>([]),
    [only, limit] = useState(false),
    [selected, select] = useState<Session>(),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      save(JSON.parse(localStorage.getItem("utt-saved") || "[]"));
    } catch {}
  }, []);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    save(next);
    try {
      localStorage.setItem("utt-saved", JSON.stringify(next));
    } catch {}
  }
  function reset() {
    admit("All");
    pick("");
    filter("");
    search("");
    choose([]);
    limit(false);
  }
  const matches = rows.filter(
    (r) =>
      (!only || saved.includes(r.slug)) &&
      (!day || day === r.day) &&
      (!art || art === r.category) &&
      (!venues.length || venues.includes(r.venue)) &&
      [r.title, r.body, r.venue]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const visible = matches
    .filter((r) => pass === "All" || r.admission === pass)
    .sort((a, b) => +a.day - +b.day || a.from.localeCompare(b.from));
  function details(r: Session) {
    return (
      <>
        <h2>{r.title}</h2>
        <p>{r.body}</p>
        <div>
          <CalendarDays />
          <time dateTime={festivalDates[+r.day - 1]?.iso}>
            {festivalDates[+r.day - 1]?.full}
          </time>
        </div>
        <div>
          <MapPin />
          {r.venue}
        </div>
        <div>
          <Clock3 />
          {sessionTime(r)} IST
        </div>
      </>
    );
  }
  return (
    <>
      <div className="utt-head">
        <h1 className="festival-title">
          Explore <img src="/brands/uttarayana.png" alt="Uttarayana" />
        </h1>
        <small>Festival calendar · 22–26 January 2027</small>
        <MapLink />
      </div>
      <div className="utt">
        <div className="utt-arts">
          {arts.map((t) => (
            <button
              key={t}
              aria-pressed={art === t}
              onClick={() => filter(art === t ? "" : t)}
            >
              <img src={photo(t, 1)} alt="" />
              <b>{t}</b>
              <span>{rows.filter((r) => r.category === t).length} events</span>
            </button>
          ))}
        </div>
        <div
          className="utt-days dated-days"
          role="group"
          aria-label="Festival day"
        >
          {["", "1", "2", "3", "4", "5"].map((n) => (
            <button key={n} aria-pressed={day === n} onClick={() => pick(n)}>
              {n ? (
                <>
                  Day {n}
                  <time dateTime={festivalDates[+n - 1].iso}>
                    {festivalDates[+n - 1].short}
                  </time>
                </>
              ) : (
                "All days"
              )}
            </button>
          ))}
          <button aria-pressed={only} onClick={() => limit(!only)}>
            <Heart />
            Saved ({saved.length})
          </button>
        </div>
        <div className="utt-layout">
          <div className="utt-filters">
            <div className="utt-caption">
              <SlidersHorizontal /> Filter by{" "}
              <button onClick={reset}>Reset</button>
            </div>
            <label className="utt-search">
              <Search />
              <input
                type="search"
                placeholder="Event or artist"
                aria-label="Search events"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <div className="utt-tools" role="group" aria-label="Admission">
              {["All", "Free", "Ticketed"].map((t) => (
                <button
                  key={t}
                  aria-pressed={pass === t}
                  onClick={() => admit(t)}
                >
                  {t}
                  <span>
                    {
                      matches.filter((r) => t === "All" || r.admission === t)
                        .length
                    }
                  </span>
                </button>
              ))}
            </div>
            <details>
              <summary>
                Venues {venues.length || ""}
                <ChevronDown />
              </summary>
              {[...new Set(rows.map((r) => r.venue))].map((v) => (
                <label key={v}>
                  <input
                    type="checkbox"
                    checked={venues.includes(v)}
                    onChange={() =>
                      choose(
                        venues.includes(v)
                          ? venues.filter((x) => x !== v)
                          : [...venues, v],
                      )
                    }
                  />
                  {v}
                </label>
              ))}
            </details>
            <details>
              <summary>
                {art ? "Art form: " + art : "Art form"}
                <ChevronDown />
              </summary>
              {["", ...new Set(rows.map(r=>r.category))].map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="genre"
                    checked={art === t}
                    onChange={() => filter(t)}
                  />
                  {t || "All arts"}
                </label>
              ))}
            </details>
          </div>
          <div>
            <div className="utt-result" aria-live="polite">
              {visible.length} {visible.length === 1 ? "event" : "events"}
              {art && " · " + art}
              {day && " · Day " + day}
            </div>
            {!visible.length && (
              <p>
                {only && !saved.length
                  ? "Select the heart on an event to save it here."
                  : "No events match your filters."}{" "}
                <button onClick={reset}>Show all events →</button>
              </p>
            )}
            <div className="utt-grid">
              {visible.map((r) => (
                <article key={r.slug}>
                  <div className="utt-image">
                    <img
                      loading="lazy"
                      src={r.image || photo(
                        r.category,
                        rows
                          .filter((x) => x.category === r.category)
                          .indexOf(r),
                      )}
                      alt=""
                    />
                    <b>Day {r.day}</b>
                    <span>{r.category}</span>
                    <button
                      aria-label={"Save " + r.title}
                      aria-pressed={saved.includes(r.slug)}
                      onClick={() => toggle(r.slug)}
                    >
                      <Heart
                        fill={saved.includes(r.slug) ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                  <div className="utt-info">
                    {details(r)}
                    <div className="utt-foot">
                      <strong className={r.admission === "Free" ? "free" : ""}>
                        {r.admission}
                      </strong>
                      <button
                        onClick={() => {
                          select(r);
                          dialog.current?.showModal();
                        }}
                      >
                        Know more <ArrowUpRight />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
        <dialog
          ref={dialog}
          aria-label="Event details"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current?.close();
          }}
        >
          {selected && (
            <div className="utt-info">
              <button
                className="utt-close"
                aria-label="Close"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
              <small>
                Day {selected.day} · {selected.category}
              </small>
              {details(selected)}
              {selected.image?.startsWith("/images/nritya-") && (
                <p>₹5,000 for 23–25 January. <a href="/workshops">View eligibility and posters ↗</a></p>
              )}
              <MapLink venue={selected.venue} />
              <strong>
                {selected.admission === "Free" ? (
                  "Free entry"
                ) : /^https:\/\//.test(selected.ticket) ? (
                  <a
                    className="btn"
                    href={selected.ticket}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {selected.image?.startsWith("/images/nritya-") ? "Register for all three days ↗" : "Book tickets ↗"}
                  </a>
                ) : (
                  "Ticketed · Booking link pending"
                )}
              </strong>
            </div>
          )}
        </dialog>
      </div>
    </>
  );
}

