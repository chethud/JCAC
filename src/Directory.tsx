import { Link } from "react-router-dom";
import { useState } from "react";
import { nav, rooms, routes } from "./navigation";
import { day, type Item } from "./data";

const spaces: Record<string, string> = {
  Navaranga: "Multipurpose hall",
  Tandava: "Multipurpose hall",
  Lasya: "Multipurpose hall",
  Vistaara: "Multipurpose hall",
  Avarana: "Multipurpose hall",
  Chittara: "Gallery",
  Ambaka: "Gallery",
  Angala: "Open-air amphitheatre",
  Nakshathra: "Open-air amphitheatre",
  Kalyani: "Open-air amphitheatre",
  Vedica: "Auditorium",
  Avasa: "Artist lounge",
};

function chat(c: Item, msg: string) {
  return "https://wa.me/" + c.phone + "?text=" + encodeURIComponent(msg);
}
export function Directory({
  intro,
  path,
  contact: c,
}: {
  intro?: string;
  path: string;
  contact: Item;
}) {
  const group = nav[path],
    name = routes[path],
    space = path.startsWith("/spaces/"),
    hire = path.startsWith("/venue-hire/");
  return (
    <>
      {path === "/academy" && (
        <img className="programme-mark" src="/brands/aaroha.png" alt="Aaroha" />
      )}
      {path === "/programmes" && (
        <Link className="more" to="/festivals">
          Explore Kala Saptami and Uttarayana →
        </Link>
      )}
      {space && <h2>{spaces[name]}</h2>}
      {path === "/spaces/tandava" && (
        <img
          className="space-art"
          src="/brands/tandava.png"
          alt="Sculpture of a dancer"
        />
      )}
      {path === "/spaces/avasa" && (
        <p>
          Avasa gives visiting artists a place to rest between performances,
          meet fellow practitioners and exchange ideas.
        </p>
      )}
      {intro && <p className="intro-copy">{intro}</p>}
      {space && (
        <p className="intro-copy">
          Planning a visit to {name}? Contact JCAC for a walkthrough, directions
          within the centre and details of the layout, seating and access. For a
          booking, include your date and group size.
        </p>
      )}
      {path === "/about/partners" && (
        <Link className="more" to="/support/sponsorships">
          Ways to partner →
        </Link>
      )}
      {path === "/support/sponsorships" && (
        <>
          <h2>Ways to partner</h2>
          <ul className="partner-types">
            {[
              "Programme Sponsorship",
              "Patronage & Philanthropy",
              "CSR Collaboration",
              "Institutional Partnerships",
            ].map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </>
      )}
      {group ? (
        <div className="directory-links">
          {Object.entries(group)
            .slice(1)
            .map(([label, url]) => (
              <Link key={url} to={url}>
                <span>
                  {label}
                  {path === "/spaces" && (
                    <small className="space-type">{spaces[label]}</small>
                  )}
                </span>{" "}
                <span>↗</span>
              </Link>
            ))}
        </div>
      ) : (
        <div className="actions">
          {(hire || space) && (
            <Link
              className="btn"
              to={"/venue-hire/enquiry?space=" + encodeURIComponent(name)}
            >
              Enquire about {name}
            </Link>
          )}
          {!hire && (
            <a
              className="btn"
              href={chat(
                c,
                "Hello JCAC, I would like more information about " + name + ".",
              )}
            >
              Ask JCAC on WhatsApp ↗
            </a>
          )}
          {path === "/visit/hours" && (
            <>
              <Link to="/events/calendar">Calendar →</Link>
              <Link to="/academy/schedule">Class schedule →</Link>
            </>
          )}
          {path === "/about/partners" && (
            <Link to="/support/collaborate">Collaborate with us →</Link>
          )}
          {space ? (
            <Link to="/visit/location">Directions →</Link>
          ) : (
            <a href={"tel:+" + c.phone}>Call +{c.phone}</a>
          )}
        </div>
      )}
    </>
  );
}
export function Enquiry({
  contact,
  venues,
}: {
  contact: Item;
  venues: Item[];
}) {
  const choices = [
    ...new Set([
      "Help me choose",
      ...rooms,
      ...venues.map((v) => v.title),
      ...Object.keys(nav["/venue-hire"]).slice(1, -1),
    ]),
  ];
  const preset =
    typeof window === "undefined"
      ? ""
      : new URLSearchParams(window.location.search).get("space") || "";
  const [draft, set] = useState("");
  return (
    <form
      className="hire-form"
      onChange={() => set("")}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        set(
          "Hello JCAC, please confirm availability and charges.\n" +
            Array.from(f.entries())
              .map(([k, v]) => k + ": " + v)
              .join("\n"),
        );
      }}
    >
      <p>
        Prepare your enquiry, then review and send it in WhatsApp. JCAC will
        need to confirm the booking.
      </p>
      <label>
        Your name
        <input name="Name" required maxLength={80} />
      </label>
      <label>
        Space
        <select name="Venue" defaultValue={preset}>
          {choices.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        Preferred date
        <input name="Date" type="date" min={day()} required />
      </label>
      <label>
        Expected attendance
        <input name="Guests" type="number" required min="1" />
      </label>
      <label>
        Programme, timings and setup
        <textarea required name="Details" maxLength={600} />
      </label>
      {draft ? (
        <>
          <p style={{ whiteSpace: "pre-wrap" }}>{draft}</p>
          <a className="btn" href={chat(contact, draft)}>
            Continue to WhatsApp ↗
          </a>
        </>
      ) : (
        <button className="btn">Review enquiry →</button>
      )}
    </form>
  );
}
export function FAQ() {
  return (
    <>
      {[
        [
          "How do I find a performance?",
          "Choose a date on the calendar and open the event for timings and admission details.",
          "/events/calendar",
        ],
        [
          "How can I join a class?",
          "Choose a course and use its WhatsApp link to check admissions and fees.",
          "/academy",
        ],
        [
          "Can I hire a space?",
          "Share your dates, attendance and setup needs. Wait for confirmation from JCAC before announcing your event.",
          "/venue-hire/enquiry",
        ],
        [
          "When can I visit?",
          "Check your programme time or call ahead for a general visit.",
          "/visit/hours",
        ],
        [
          "Who can help with accessibility?",
          "Contact the centre before travelling to check the route and seating for your specific space.",
          "/contact",
        ],
        [
          "How can I volunteer?",
          "Tell the team which activities interest you and when you are available.",
          "/volunteer",
        ],
      ].map(([q, a, url]) => (
        <details className="question" key={url}>
          <summary>{q}</summary>
          <p>{a}</p>
          <Link to={url}>{routes[url]} →</Link>
        </details>
      ))}
    </>
  );
}
