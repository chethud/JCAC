import { useState } from "react";
import { Link } from "react-router-dom";
import { day, instant, past, when, type Item } from "./data";
export function Calendar({ rows }: { rows: Item[] }) {
  const [month, set] = useState(day().slice(0, 7));
  const first = new Date(month + "-01T00:00Z");
  function shift(n: number) {
    const d = new Date(first);
    d.setUTCMonth(d.getUTCMonth() + n);
    set(day(d).slice(0, 7));
  }
  return (
    <>
      <div className="actions month-controls">
        <button onClick={() => shift(-1)}>← Previous</button>
        <h3 aria-live="polite">
          {first.toLocaleString("en", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}
        </h3>
        <button onClick={() => set(day().slice(0, 7))}>Today</button>
        <button onClick={() => shift(1)}>Next →</button>
      </div>
      <div className="calendar">
        {"Sun Mon Tue Wed Thu Fri Sat".split(" ").map((d) => (
          <b key={d}>{d}</b>
        ))}
        {Array.from({ length: first.getUTCDay() }, (_, i) => (
          <span key={i} />
        ))}
        {Array.from({ length: 31 }, (_, i) => {
          const date = month + "-" + String(i + 1).padStart(2, "0");
          if (day(new Date(date)) !== date) return null;
          const list = rows.filter(
            (r) =>
              day(new Date(instant(r.start))) <= date &&
              day(new Date(instant(r.end || r.start))) >= date,
          );
          return (
            <div key={date} className={list.length ? "filled" : ""}>
              {i + 1}
              {list.map((r) => (
                <Link key={r.slug} to={"/events/" + r.slug}>
                  {r.title} · {when(r)}
                </Link>
              ))}
            </div>
          );
        })}
      </div>
      <p className="empty-month" role="status">
        No events listed for this month.
      </p>
      <h3>Coming up</h3>
    </>
  );
}
export function ICS({ row: r }: { row: Item }) {
  if (!r.start) return null;
  const stamp = (n: number) =>
    new Date(n).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const clean = (s: string) =>
    s.replace(/[\r\n]/g, " ").replace(/[,;\\]/g, "\\$&");
  const all = r.start.length === 10;
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JCAC//Events//EN",
    "BEGIN:VEVENT",
    "UID:" + r.slug + "@jcacmysuru.com",
    "DTSTAMP:" + stamp(Date.now()),
    all
      ? "DTSTART;VALUE=DATE:" + r.start.replaceAll("-", "")
      : "DTSTART:" + stamp(instant(r.start)),
    ...(r.end ? ["DTEND:" + stamp(instant(r.end, true))] : []),
    "SUMMARY:" + clean(r.title),
    "LOCATION:" + clean(r.venue || "JCAC"),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return (
    <a
      download={r.slug + ".ics"}
      href={"data:text/calendar;charset=utf-8," + encodeURIComponent(content)}
    >
      Add to calendar ↓
    </a>
  );
}
export function Listing({
  rows,
  archive = false,
  calendar = false,
  render,
}: {
  rows: Item[];
  archive?: boolean;
  calendar?: boolean;
  render: (rows: Item[]) => React.ReactNode;
}) {
  const [cat, set] = useState(""),
    [year, choose] = useState("");
  const filtered = rows.filter(
    (r) => (!cat || r.category === cat) && (!year || r.start.startsWith(year)),
  );
  return (
    <>
      <div className="actions">
        {[...new Set(["", ...rows.map((r) => r.category)])].map((c) => (
          <button key={c} aria-pressed={cat === c} onClick={() => set(c)}>
            {c || "All"}
          </button>
        ))}
        {archive && (
          <select aria-label="Year" onChange={(e) => choose(e.target.value)}>
            <option value="">All years</option>
            {[...new Set(rows.map((r) => r.start.slice(0, 4)))].map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        )}
      </div>
      {calendar && <Calendar rows={filtered} />}
      {render(
        filtered
          .filter((r) => past(r) === archive)
          .sort(
            (a, b) =>
              Number(!!b.featured) - Number(!!a.featured) ||
              (instant(a.start) - instant(b.start)) * (archive ? -1 : 1),
          ),
      )}
    </>
  );
}
