import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Heart,
  MapPin,
  X,
} from "lucide-react";
import { MapLink } from "./VenueMap";
import { sessionTime } from "./Schedule";
import sessions from "./kalaSaptami.json";

type KalaSession = (typeof sessions)[number];

export default function KalaSchedule({ rows = sessions }: { rows?: KalaSession[] }) {
  const [saved, save] = useState<string[]>([]);
  const [only, limit] = useState(false);
  const [selected, select] = useState<KalaSession>();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      save(JSON.parse(localStorage.getItem("kala-saved") || "[]"));
    } catch {}
  }, []);

  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    save(next);
    try {
      localStorage.setItem("kala-saved", JSON.stringify(next));
    } catch {}
  }

  const visible = rows
    .filter((r) => !only || saved.includes(r.slug))
    .sort((a, b) => a.date.localeCompare(b.date) || a.from.localeCompare(b.from));

  function details(r: KalaSession) {
    return (
      <>
        <h2>{r.title}</h2>
        <p className="kala-credits">
          <span>{r.subtitle}</span> <strong>{r.artist}</strong>
          {"honour" in r && r.honour && (
            <>
              <br />
              <strong>{r.honour}</strong>
            </>
          )}
          {"presentedBy" in r && r.presentedBy && (
            <>
              <br />
              <span>Presented by</span> <strong>{r.presentedBy}</strong>
            </>
          )}
        </p>
        <div>
          <CalendarDays />
          <time dateTime={r.date}>{r.dateLabel}</time>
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
    <div className="kala-schedule">
      <div className="utt-head">
        <h1 className="festival-title">
          Explore <img src="/brands/kala.png" alt="Kala Saptami" />
        </h1>
        <small>Weekly Cultural Programme · Wednesday, 6 January 2027</small>
        <MapLink />
      </div>
      <div className="utt">
        <div className="utt-days kala-toolbar">
          <button
            type="button"
            aria-pressed={!only}
            onClick={() => limit(false)}
          >
            Wed 6 Jan ({rows.length})
          </button>
          <button
            type="button"
            aria-pressed={only}
            onClick={() => limit((v) => !v)}
          >
            <Heart fill={only ? "currentColor" : "none"} /> Saved ({saved.length})
          </button>
        </div>

        <div className="utt-result" aria-live="polite">
          {visible.length} {visible.length === 1 ? "performance" : "performances"} · 6 January 2027
        </div>

        {!visible.length && (
          <p>
            Select the heart on a performance to save it here.{" "}
            <button type="button" onClick={() => limit(false)}>
              Show all performances →
            </button>
          </p>
        )}

        <div className="utt-grid">
          {visible.map((r) => (
            <article key={r.slug}>
              <div className="utt-image">
                <img src={r.image} alt={`${r.title} — ${r.artist}`} />
                <b>{r.shortDate}</b>
                <span>{r.category}</span>
                <button
                  type="button"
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
                  <strong>{sessionTime(r)}</strong>
                  <button
                    type="button"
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

        <dialog
          ref={dialog}
          aria-label="Performance details"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current?.close();
          }}
        >
          {selected && (
            <div className="utt-info">
              <button
                type="button"
                className="utt-close"
                aria-label="Close"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
              <small>
                {selected.shortDate} · {selected.category}
              </small>
              {details(selected)}
              <MapLink venue={selected.venue} />
            </div>
          )}
        </dialog>
      </div>
    </div>
  );
}
