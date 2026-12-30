import { failed, sendEnquiry, useEnquiryConsent } from "./EnquiryConsent";
import { confirmSubmission } from "./AccountForm";
import { RentalSpecs } from "./RentalSpecs";
import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import { hireRooms, hireLinks, nav, rooms, routes } from "./navigation";
import { day, type Item } from "./data";
import "./supporters.css";

function matchLogo(supporters: Item[], needle: string) {
  return supporters.find((s) =>
    s.title.toLowerCase().includes(needle.toLowerCase()),
  );
}

function Supporters({supporters, acknowledgements}: {supporters:Item[]; acknowledgements:Item[]}) {
  const track = useRef<HTMLDivElement>(null);
  function nextLogo() {
    const animation = track.current?.getAnimations()[0];
    if (!animation || !carousel.length) return;
    const duration = Number(animation.effect?.getTiming().duration);
    animation.currentTime = Number(animation.currentTime) + duration / carousel.length;
  }

  const leadSupported = [
    { key: "mgbw", label: "MGBW Group", logo: matchLogo(supporters, "mgbw") },
    { key: "silent-shores", label: "Silent Shores Resort & Spa", logo: matchLogo(supporters, "silent shores") },
    { key: "jg", label: "J&G Group", logo: matchLogo(supporters, "j&g") },
  ];
  const brigade = matchLogo(supporters, "brigade");
  const karnataka = matchLogo(supporters, "karnataka tourism");
  const starOfMysore = matchLogo(supporters, "star of mysore");
  const featuredSlugs = new Set(
    [
      ...leadSupported.map((item) => item.logo?.slug),
      brigade?.slug,
      karnataka?.slug,
      starOfMysore?.slug,
    ].filter(Boolean),
  );
  const carousel = supporters.filter((s) => !featuredSlugs.has(s.slug));

  const normalizeName = (s = "") =>
    s
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\b(group|groups|constructions|resort|spa|and|of|the)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const logoNames = supporters.map((s) => normalizeName(s.title)).filter(Boolean);
  const hasLogo = (company = "") => {
    const target = normalizeName(company);
    if (!target) return false;
    return logoNames.some(
      (name) => target.includes(name) || name.includes(target),
    );
  };
  const patronsOnly = acknowledgements
    .filter((entry) => !hasLogo(entry.company))
    .sort((a, b) => {
      const rank = (e: Item) =>
        /j&g/i.test(e.company || e.title || "") ? 0 : 1;
      return rank(a) - rank(b);
    });

  return (
    <div className="supporters">
      <div className="supporter-section" aria-labelledby="supported-by-heading">
        <div className="supporter-heading">
          <h2 id="supported-by-heading">Supported by</h2>
          <button type="button" aria-label="Next supporter logo" onClick={nextLogo}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12h18m-7-7 7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="supporter-lead" aria-label="Supported by">
          {leadSupported.map(({ key, label, logo }) => (
            <div key={key} className="supporter-lead-card">
              {logo?.image ? (
                <img src={logo.image} alt={logo.title || label} />
              ) : (
                <span className="supporter-wordmark">{label}</span>
              )}
            </div>
          ))}
        </div>

        <div className="supporter-window">
          <div className="supporter-track" ref={track}>
            {[0, 1].map(copy => (
              <div key={copy} aria-hidden={copy === 1}>
                {carousel.map(({ title, image, slug }) => (
                  <img key={slug} src={image} alt={title} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {(brigade || karnataka || starOfMysore) && (
        <div className="partner-highlights" role="region" aria-label="Highlighted partners">
          {brigade && (
            <div className="partner-highlight-card is-brigade">
              <span className="partner-highlight-badge">Highlighted Partner</span>
              <div className="partner-highlight-logo">
                <img src={brigade.image} alt={brigade.title} />
              </div>
              <span className="partner-highlight-name">Brigade</span>
            </div>
          )}
          <div className="partner-highlight-row">
            {karnataka && (
              <div className="partner-highlight-card is-featured">
                <span className="partner-highlight-badge">Partner</span>
                <div className="partner-highlight-logo">
                  <img src={karnataka.image} alt="Karnataka Tourism — One state. Many worlds." />
                </div>
                <span className="partner-highlight-name">Karnataka — One State. Many Worlds.</span>
              </div>
            )}
            {starOfMysore && (
              <div className="partner-highlight-card is-media">
                <span className="partner-highlight-badge">Media Partner</span>
                <div className="partner-highlight-logo">
                  <img src={starOfMysore.image} alt={starOfMysore.title} />
                </div>
                <span className="partner-highlight-name">Star of Mysore</span>
              </div>
            )}
          </div>
        </div>
      )}

      {patronsOnly.length > 0 && (
        <div className="patrons-section" role="region" aria-labelledby="patrons-heading">
          <h2 id="patrons-heading">Patrons</h2>
          <div className="patrons-grid">
            {patronsOnly.map(({ person, company, slug }) => (
              <div key={slug} className="patron-card">
                <strong>{person || company}</strong>
                {person && company && <span>{company}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const spaces: Record<string, string> = {
  Navaranga: "Multipurpose hall",
  Tandava: "Multipurpose hall",
  Lasya: "Multipurpose hall",
  Vistaara: "Multipurpose hall",
  Avarana: "Multipurpose hall",
  Chittara: "Gallery space",
  Ambaka: "Multipurpose hall",
  Angala: "Open-air amphitheatre",
  Nakshathra: "Open-air amphitheatre",
  Kalyani: "Open-air amphitheatre",
  Vedica: "Auditorium",
  Avasa: "Artist residency",
};

function chat(c: Item, msg: string) {
  return "https://wa.me/" + c.phone + "?text=" + encodeURIComponent(msg);
}
export function Directory({
  intro,
  path,
  contact: c,
  photos = [], supporters = [], patrons = [],
}: {
  photos?: Item[]; supporters?: Item[]; patrons?: Item[];
  intro?: string;
  path: string;
  contact: Item;
}) {
  const group = nav[path],
    name = routes[path],
    space = path.startsWith("/spaces/"),
    hire = path.startsWith("/venue-hire/");
  const [selected, selectPhoto] = useState(0);
  const photo = photos[selected] || photos[0];
  const profile = space && (photo || path === "/spaces/chittara");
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
      {profile ? (
        <div className="space-profile">
          <figure>
            {photo ? (
              <>
                <a
                  className="space-main-photo"
                  href={photo.image}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={"Open full photo: " + photo.title}
                >
                  <img
                    src={photo.image}
                    alt={photo.title}
                  />
                </a>
                {photos.length > 1 && (
                  <div
                    className="space-thumbs"
                    role="group"
                    aria-label={name + " photos"}
                  >
                    {photos.map((image, i) => (
                      <button
                        type="button"
                        key={image.slug}
                        aria-label={
                          "Show photo " +
                          (i + 1) +
                          " of " +
                          photos.length +
                          ": " +
                          image.title
                        }
                        aria-pressed={image === photo}
                        onClick={() => selectPhoto(i)}
                      >
                        <img src={image.image} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <img
                  src="/venues/ground-floor-entrance.webp"
                  alt="Main entrance to JCAC"
                />
                <figcaption>
                  JCAC main entrance ·{" "}
                  <Link to="/visit/map?floor=0">
                    Find Chittara on the ground floor →
                  </Link>
                </figcaption>
              </>
            )}
          </figure>
          <div>
            <h2>{spaces[name]}</h2>
            <RentalSpecs path={path} />
            {intro && <p>{intro}</p>}
            <Link
              className="btn"
              to={"/venue-hire/enquiry?space=" + encodeURIComponent(name)}
            >
              Enquire about {name}
            </Link>
          </div>
        </div>
      ) : (
        <>
          {path === "/venue-hire/auditorium" && (
            <h2><Link to="/spaces/vedica">Vedica ↗</Link></h2>
          )}
          {space && <h2>{spaces[name]}</h2>}
          <RentalSpecs path={path} />
        </>
      )}
      {!profile && intro && <p className="intro-copy">{intro}</p>}
      {space && !profile && (
        <p className="intro-copy">
          Planning a visit to {name}? Contact JCAC for a walkthrough, directions
          within the centre and details of the layout, seating and access. For a
          booking, include your date and group size.
        </p>
      )}
      {path === "/about/partners" && (
        <>
        <Supporters supporters={supporters} acknowledgements={patrons} />
        <Link className="more" to="/support/sponsorships">
          Ways to partner →
        </Link>
        </>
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
      {hireRooms[path] && (
        <div className="directory-links">
          {hireRooms[path].map(room => {
            const url = "/spaces/" + room.toLowerCase();
            return (
              <Link key={room} to={url}>
                <span>{room}<RentalSpecs path={url} compact /></span>
                <span aria-hidden="true">↗</span>
              </Link>
            );
          })}
        </div>
      )}
      {path === "/spaces" && (
        <>
          <div className="actions">
            <Link className="btn" to={hireLinks["Venue Enquiry"]}>Enquire about a venue →</Link>
          </div>
          <h2>Venue hire</h2>
          <div className="directory-links">
            {Object.entries(hireLinks).filter(([, url]) => url !== hireLinks["Venue Enquiry"]).map(([label, url]) => (
              <Link key={url} to={url}>{label} <span>↗</span></Link>
            ))}
          </div>
          <h2>Browse by space</h2>
        </>
      )}
      {group ? (
        <div className="directory-links">
          {Object.entries(group)
            .slice(1)
            .filter(([, url]) => path !== "/spaces" || url.startsWith("/spaces/"))
            .map(([label, url]) => (
              <Link key={url} to={url}>
                <span>
                  {label}
                  {path === "/spaces" && (
                    <>
                      <small className="space-type">{spaces[label]}</small>
                      <RentalSpecs path={url} compact />
                    </>
                  )}
                </span>{" "}
                <span>↗</span>
              </Link>
            ))}
        </div>
      ) : (
        <div className="actions">
          {(hire || space) && !profile && (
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
      ...Object.keys(hireLinks).slice(0, -1),
    ]),
  ];
  const preset =
    typeof window === "undefined"
      ? ""
      : new URLSearchParams(window.location.search).get("space") || "";
  const [draft, set] = useState("");
  const [status, setStatus] = useState("");
  const consent = useEnquiryConsent();
  const sending = status === "Sending…";
  return (
    <form
      className="hire-form"
      onChange={() => {set(""); setStatus("");}}
      onSubmit={async e => {
        e.preventDefault();
        if (!consent.agreed || sending) return;
        const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;
        if ((e.nativeEvent as SubmitEvent).submitter?.id === "review-whatsapp") {
          set("Hello JCAC, please confirm availability and charges.\n" +
            Object.entries(values).filter(([k]) => k !== "website").map(([k,v]) => (k === "target" ? "Venue" : k) + ": " + v).join("\n"));
          return;
        }
        set("");
        setStatus("Sending…");
        try {
          if (!await sendEnquiry("venue",values,consent.agreed)) return setStatus(failed);
          confirmSubmission("venue_enquiries");
        } catch { setStatus(failed); }
      }}
    >
      <p>
        Send your enquiry by email or review it before sending on WhatsApp. JCAC will confirm availability and charges.
      </p>
      <label>
        Your name
        <input name="name" required maxLength={80} />
      </label>
      <label>Email<input name="email" type="email" required maxLength={254} /></label>
      <label>Phone<input name="phone" type="tel" required pattern="[+0-9 ]{8,20}" /></label>
      <input hidden name="website" tabIndex={-1} />
      <label>Event type<input name="type" required maxLength={100} />
      </label>
      <label>
        Space
        <select name="target" defaultValue={preset === "Vedika" ? "Vedika Auditorium" : preset}>
          {choices.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        Preferred date
        <input name="date" type="date" min={day()} required />
      </label>
      <label>
        Expected attendance
        <input name="attendees" type="number" required min="1" />
      </label>
      <label>
        Programme, timings and setup
        <textarea required name="requirements" maxLength={600} />
      </label>
      {consent.checkbox}
      <button className="btn" disabled={!consent.agreed || sending}>Send enquiry</button>
      <output>{status}</output>
      {draft && consent.agreed ? (
        <>
          <p style={{ whiteSpace: "pre-wrap" }}>{draft}</p>
          <a className="btn" href={chat(contact, draft)}>
            Continue to WhatsApp ↗
          </a>
        </>
      ) : (
        <button className="btn" id="review-whatsapp" disabled={!consent.agreed || sending}>Review for WhatsApp →</button>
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
