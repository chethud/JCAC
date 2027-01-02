import { youtubeId } from "../lib/studio";
import { MapLink } from "./VenueMap";
import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Instagram,
  ArrowUpRight,
  MapPin,
  Coffee,
  Images,
  Landmark,
  X,
} from "lucide-react";
import { day, instant, href, type Catalog, type Item } from "./data";
export const hours = "Office hours · Daily, 10 AM to 6 PM IST";
const menu =
  "https://www.speque.com/ContactLessDining/Menu/Restaurant/618682708";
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
        src="/brands/arterra-menu.png"
        alt="Scan to open the Arterra Café menu"
      />
      <div className="cafe-links">
        <a href={menu} target="_blank" rel="noopener noreferrer">View café menu ↗</a>
        <a href="https://www.instagram.com/arterramysuru/" target="_blank" rel="noopener noreferrer">
          <Instagram size={20} aria-hidden="true" />
          <span>Follow @arterramysuru on Instagram ↗</span>
        </a>
      </div>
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
        "Kala Saptami": "/festivals/kala-saptami",
        "Uttarayana · Schedule": "/uttarayana",
        Workshops: "/workshops",
        "Event calendar": "/events/calendar",
        "Past events": "/events/past?organiser=JCAC",
      }).map(([name, url]) => (
        <Link key={url} to={url}>
          {name} <span>↗</span>
        </Link>
      ))}
    </div>
  );
}
export function Film({link}: {link?: string}) {
  const id = youtubeId(link) || "IA7dJQvZYZc";
  return (
    <div className="featured-film">
      <div className="featured-player">
      <iframe
        title="JCAC film on YouTube"
        loading="lazy"
        src={"https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&mute=1&playsinline=1&rel=0"}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      </div>
      <div className="featured-links">
        <a href={"https://youtu.be/"+id} target="_blank" rel="noreferrer">
          Watch on YouTube ↗
        </a>
        <Link to="/gallery/videos">More videos →</Link>
      </div>
    </div>
  );
}
export function Feedback({ contact }: { contact: Item }) {
  const [draft, set] = useState("");
  return (
    <form
      className="hire-form request-form single-form"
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
      <div className="request-heading"><div>
        <h3>Tell us about your visit</h3>
        <p>Review your feedback in your email app before sending it to {contact.email}.</p>
      </div></div>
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
