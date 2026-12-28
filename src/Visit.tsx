import { MapLink } from "./VenueMap";
import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  MapPin,
  Coffee,
  Images,
  Landmark,
  X,
  PlayCircle,
} from "lucide-react";
import { day, instant, href, type Catalog, type Item } from "./data";
export const hours = "Contact hours · 10 AM to 6 PM IST";
const menu =
  "https://wa.me/917899033303?text=Please%20share%20the%20Arterra%20menu";
const keys = ["Events today", "Location", "Café", "Gallery", "Spaces"];
const urls = [
  "/events/calendar",
  "/visit/location",
  "/spaces/arterra",
  "/gallery/photos",
  "/spaces",
];
export function Cafe() {
  return (
    <div className="cafe-menu">
      <img
        width="138"
        height="138"
        src="/brands/menu.svg"
        alt="Scan to request the Arterra menu on WhatsApp"
      />
      <a href={menu}>Request the café menu on WhatsApp ↗</a>
    </div>
  );
}
export function Quick({ data: d }: { data: Catalog }) {
  const [i, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  const today = day(),
    events = d.events.filter(
      (r) =>
        r.start &&
        day(new Date(instant(r.start))) <= today &&
        day(new Date(instant(r.end || r.start))) >= today,
    );
  return (
    <>
      <div className="visit-keys" role="group" aria-label="Plan your visit">
        <h2>
          <span>
            Plan your <em>visit</em>
          </span>
        </h2>
        {[null, MapPin, Coffee, Images, Landmark].map((Icon, j) => (
          <button
            key={j}
            aria-label={j === 0 ? "Events today" : undefined}
            aria-haspopup="dialog"
            onClick={() => {
              set(j);
              ref.current?.showModal();
            }}
          >
            {Icon ? (
              <Icon strokeWidth={1.6} />
            ) : (
              <time dateTime={today}>
                <b>{today.slice(-2)}</b>
                {new Date(today + "T12:00:00Z").toLocaleString("en-GB", {
                  month: "short",
                  timeZone: "Asia/Kolkata",
                })}
              </time>
            )}
            <span>
              {
                [
                  "Events today",
                  "Get directions",
                  "Arterra Café",
                  "Photo gallery",
                  "Our spaces",
                ][j]
              }
              {!j && (
                <small>
                  {events.length
                    ? events.length + " scheduled"
                    : "Check the schedule"}
                </small>
              )}
            </span>
            <ArrowUpRight size={17} />
          </button>
        ))}
      </div>
      <dialog
        className="visit-dialog"
        ref={ref}
        aria-labelledby="quick-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div>
          <button aria-label="Close" onClick={() => ref.current?.close()}>
            <X />
          </button>
          <h2 id="quick-title">{keys[i]}</h2>
          {i === 0 &&
            (events.length ? (
              events.map((r) => (
                <Link className="line" key={r.slug} to={href("events", r)}>
                  {r.title} · {r.venue} →
                </Link>
              ))
            ) : (
              <p>No events are listed for today in Mysuru.</p>
            ))}
          {i === 1 && (
            <>
              <p>{d.site_settings[0].body}</p>
              <p>{hours}</p>
            </>
          )}
          {i === 2 && (
            <>
              <h3>Arterra Café</h3>
              <Cafe />
            </>
          )}
          {i === 3 && (
            <div className="quick-photos">
              {d.gallery_images.slice(0, 4).map((r) => (
                <img key={r.slug} src={r.image} alt={r.title} />
              ))}
            </div>
          )}
          {i === 4 && (
            <p>
              Explore five multipurpose halls, two galleries, three open-air
              amphitheatres, the auditorium and the artist lounge.
            </p>
          )}
          {[1, 2, 4].includes(i) && (
            <div>
              <MapLink venue={i === 2 ? "Arterra Café" : ""} />
            </div>
          )}
          <Link className="btn" to={urls[i]}>
            {
              [
                "Event calendar",
                "Get directions",
                "Visit Arterra",
                "Photo gallery",
                "Explore spaces",
              ][i]
            }{" "}
            →
          </Link>
        </div>
      </dialog>
    </>
  );
}
export function ProgrammeLinks() {
  return (
    <div className="directory-links">
      {Object.entries({
        "Uttarayana · Schedule": "/uttarayana",
        "Kala Saptami": "/festivals/kala-saptami",
        "JCAC Collective": "/programmes/collective",
        "JCAC Workshops": "/workshops",
        "Guest events at JCAC": "/events/guest",
        "Event calendar": "/events/calendar",
        "Past events": "/events/past",
        Videos: "/gallery/videos",
      }).map(([name, url]) => (
        <Link key={url} to={url}>
          {name} <span>↗</span>
        </Link>
      ))}
    </div>
  );
}
const [filmUrl] = Object.values(
  import.meta.glob<string>("./media/jcac-film.{mp4,webm}", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
export function Film({ front }: { front?: Item }) {
  const player = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const poster = front?.image || "/images/21.webp";
  const reel = front?.link || "https://www.instagram.com/reel/DhCl43aSIGZ/";
  const [failed, setFailed] = useState(false);
  if (filmUrl && !failed)
    return (
      <div className="jcac-film inline-film">
        <video
          src={filmUrl}
          aria-label="JCAC film"
          poster={poster}
          autoPlay
          muted
          playsInline
          loop
          controls
          onError={() => setFailed(true)}
        />
        <Link to="/gallery/videos">More videos →</Link>
      </div>
    );
  return (
    <>
      <div
        className="jcac-film"
        style={{
          backgroundImage:
            "linear-gradient(0deg,#170608e6,transparent 50%),url(" +
            JSON.stringify(poster) +
            ")",
        }}
      >
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            player.current?.showModal();
            setOpen(true);
          }}
        >
          <PlayCircle size={48} />
          <span>Watch the film</span>
        </button>
        <Link to="/gallery/videos">More videos →</Link>
      </div>
      <dialog
        className="film-player"
        ref={player}
        aria-label="JCAC film"
        onClose={() => setOpen(false)}
      >
        <div>
          <a href={reel} target="_blank" rel="noreferrer">
            Open on Instagram ↗
          </a>
          <button type="button" onClick={() => player.current?.close()}>
            Close ×
          </button>
        </div>
        {open && (
          <iframe
            title="JCAC film on Instagram"
            src={reel + "embed/"}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        )}
      </dialog>
    </>
  );
}
export function Feedback({ contact }: { contact: Item }) {
  const [draft, set] = useState("");
  return (
    <form
      className="hire-form"
      onChange={() => set("")}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        set(
          "mailto:" +
            contact.email +
            "?subject=JCAC%20feedback&body=" +
            encodeURIComponent(f.get("topic") + "\n" + f.get("message")),
        );
      }}
    >
      <p>
        Tell us about your visit. Review your feedback in your email app before
        sending it to {contact.email}.
      </p>
      <label>
        About
        <select name="topic">
          {[
            "Events",
            "Facilities",
            "Classes",
            "Arterra Café",
            "Website",
            "Other",
          ].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Your feedback
        <textarea name="message" required maxLength={700} rows={5} />
      </label>
      {draft ? (
        <a className="btn" href={draft}>
          Open email draft ↗
        </a>
      ) : (
        <button className="btn">Prepare feedback →</button>
      )}
    </form>
  );
}
