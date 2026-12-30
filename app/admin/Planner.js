"use client";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";

export const todayIST = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
const label = (iso, options) =>
  new Date(iso + "T12:00Z").toLocaleDateString("en-IN", {
    timeZone: "UTC",
    ...options,
  });

export default function Planner({ data, date, setDate, create, select }) {
  const month = date.slice(0, 7);
  const first = new Date(month + "-01T00:00Z");
  const count = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  function shift(delta) {
    first.setUTCMonth(first.getUTCMonth() + delta);
    setDate(first.toISOString().slice(0, 10));
  }
  const sessions = [
    ...data.events.map((r, i) => ({
      table: "events",
      i,
      title: r.title,
      venue: r.venue,
      type: r.organiser === "Guest" ? "Events by Others" : "Events by JCAC",
      start: r.start,
      end: r.end || r.start,
    })),
    ...data.uttarayana.map((r, i) => {
      const prefix = "2027-01-" + (21 + Number(r.day)) + "T";
      return {
        table: "uttarayana",
        i,
        title: r.title,
        venue: r.venue,
        type: "Uttarayana",
        start: prefix + r.from,
        end: r.until ? prefix + r.until : prefix.slice(0,10),
      };
    }),
  ].sort((a, b) => a.start.localeCompare(b.start));
  const onDay = (iso) =>
    sessions.filter(
      (s) => s.start.slice(0, 10) <= iso && s.end.slice(0, 10) >= iso,
    );
  const active = onDay(date);
  const festivalDay = date >= "2027-01-22" && date <= "2027-01-26";
  return (
    <div className="planner">
      <section>
        <div className="planner-actions">
          <button aria-label="Previous month" onClick={() => shift(-1)}>
            <ChevronLeft />
          </button>
          <h2 aria-live="polite">
            {label(date, { month: "long", year: "numeric" })}
          </h2>
          <button aria-label="Next month" onClick={() => shift(1)}>
            <ChevronRight />
          </button>
        </div>
        <div className="planner-grid">
          {"Sun Mon Tue Wed Thu Fri Sat".split(" ").map((d) => (
            <small key={d}>{d}</small>
          ))}
          {Array.from({ length: count }, (_, i) => {
            const iso = month + "-" + String(i + 1).padStart(2, "0");
            const n = onDay(iso).length;
            return (
              <button
                key={iso}
                style={
                  i === 0
                    ? { gridColumnStart: first.getUTCDay() + 1 }
                    : undefined
                }
                aria-label={iso + " · " + n + " events"}
                aria-pressed={iso === date}
                onClick={() => setDate(iso)}
              >
                {i + 1}
                {n > 0 && <b>{n}</b>}
              </button>
            );
          })}
        </div>
        <div className="planner-actions">
          <button onClick={() => setDate(todayIST())}>Today</button>
          <button onClick={() => setDate("2027-01-22")}>Uttarayana 2027</button>
        </div>
      </section>
      <section>
        <small>Day schedule · IST</small>
        <h2>
          {label(date, {
            weekday: "short",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </h2>
        {!active.length && <p>No events scheduled for this date.</p>}
        {active.map((s) => (
          <button
            className="planner-entry"
            key={s.table + s.i}
            onClick={() => select(s.table, s.i)}
          >
            <small>
              {s.type} · {s.start.slice(11, 16) || "All day"}
              {s.end.length > 10 && " – " + s.end.slice(11, 16)}
            </small>
            <strong>{s.title}</strong>
            {s.venue}
          </button>
        ))}
        <div className="studio-actions">
          {["JCAC", "Guest"].map((org) => (
            <button
              key={org}
              onClick={() =>
                create("events", {
                  organiser: org,
                  start: date + "T18:00",
                  end: date + "T19:00",
                })
              }
            >
              <Plus />
              {org === "JCAC" ? "Event by JCAC" : "Event by Others"}
            </button>
          ))}
          {festivalDay && (
            <button
              onClick={() =>
                create("uttarayana", {
                  day: String(Number(date.slice(-2)) - 21),
                })
              }
            >
              <CalendarDays />
              Uttarayana session
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
