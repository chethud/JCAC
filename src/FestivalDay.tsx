import { when, type Item } from "./data";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { sessionTime, festivalDates } from "./Schedule";
import type sessions from "./uttarayana.json";
import "./festivalCalendar.css";

export function FestivalDay({
  index,
  entries,
  iso,
  events,
}: {
  iso: string;
  events: Item[];
  index: number;
  entries: ((typeof sessions)[number] & { link?: string })[];
}) {
  const panel = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number>(0);
  const date = festivalDates[index] ?? {
    iso,
    short: new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
    full: new Date(iso).toLocaleDateString("en-GB", {
      dateStyle: "full",
      timeZone: "UTC",
    }),
  };
  const title = entries.length
    ? "Uttarayana · Day " + (index + 1)
    : "Day schedule";
  const count = entries.length + events.length;
  const schedule = [
    ...entries.map((session) => ({ time: session.from, session })),
    ...events.map((event) => ({
      time: event.start.slice(0, 10) < iso ? "" : event.start.slice(11, 16),
      event,
    })),
  ].sort((a, b) => a.time.localeCompare(b.time));
  const cancel = () => window.clearTimeout(timer.current);
  function close() {
    cancel();
    panel.current?.hidePopover();
  }
  function leave() {
    cancel();
    timer.current = window.setTimeout(() => {
      if (
        !panel.current?.matches(":focus-within, :hover") &&
        !button.current?.matches(":hover")
      )
        close();
    }, 220);
  }
  function open() {
    cancel();
    const el = panel.current!;
    const rect = button.current!.getBoundingClientRect();
    if (!el.matches(":popover-open")) {
      el.showPopover();
      el.scrollTop = 0;
    }
    const x =
      rect.left > innerWidth / 2 ? rect.left - el.offsetWidth : rect.right;
    el.style.left =
      Math.max(12, Math.min(x, innerWidth - el.offsetWidth - 12)) + "px";
    el.style.top =
      Math.max(
        12,
        Math.min(rect.top - 60, innerHeight - el.offsetHeight - 12),
      ) + "px";
  }
  return (
    <div
      className="filled festival-cell"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") open();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") leave();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <button
        ref={button}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) open();
        }}
        onClick={open}
        aria-haspopup="dialog"
        aria-controls={date.iso}
      >
        <strong>{date.short}</strong> {entries.length ? title : events[0].title}
        <span>
          {count} {count === 1 ? "event" : "events"} ↗
        </span>
      </button>
      <section
        popover="auto"
        id={date.iso}
        role="dialog"
        aria-label={title + " " + date.full}
        ref={panel}
        className="festival-pop"
        onPointerEnter={cancel}
      >
        <section>
          <button aria-label="Close schedule" onClick={close}>
            ×
          </button>
          {entries.length > 0 && (
            <img
              className="festival-mark"
              src="/brands/uttarayana-white.png"
              alt=""
            />
          )}
          <strong>{title}</strong>
          <time dateTime={date.iso}>{date.full} · IST{entries.length > 0 && " · Tentative"}</time>
        </section>
        {schedule.map((slot) => {
          if ("event" in slot) {
            const r = slot.event;
            return (
              <article key={r.slug}>
                <Link className="festival-event" to={"/events/" + r.slug}>
                  <small>
                    {when(r)}
                    {r.end && r.end !== r.start
                      ? " – " + when({ ...r, start: r.end })
                      : ""}
                  </small>
                  <strong>{r.title}</strong>
                  {[
                    r.venue,
                    r.category,
                    r.organiser === "Guest"
                      ? "Events by Others"
                      : "Events by JCAC",
                    r.artist,
                    r.price,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  {r.body && <div>{r.body}</div>}
                  <span className="event-social">View event →</span>
                </Link>
              </article>
            );
          }
          const r = slot.session;
          return (
            <article key={r.slug}>
              <a
                className="festival-event"
                href={r.link || "https://www.instagram.com/jcacmysuru/"}
                target="_blank"
                rel="noopener noreferrer"
              >
                <small>
                  {sessionTime(r)} · {r.admission}
                </small>
                <strong>{r.title}</strong>
                {r.body}
                <br />
                {r.venue} · {r.category}
                <span className="event-social">
                  {r.link ? "Event details" : "Instagram"} ↗
                </span>
              </a>
              {r.admission === "Ticketed" &&
                (/^https:\/\//.test(r.ticket) ? (
                  <a href={r.ticket}>Book tickets ↗</a>
                ) : null)}
            </article>
          );
        })}
        {entries.length > 0 && (
          <Link to={"/uttarayana?day=" + (index + 1)}>View day schedule →</Link>
        )}
      </section>
    </div>
  );
}
