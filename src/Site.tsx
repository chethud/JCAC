import Discover from "./Discover";
import ArterraPage from "./ArterraPage";
import KalaSchedule from "./KalaSchedule";
import { MessageCircle } from "lucide-react";
import VideoGallery from "./VideoGallery";
import { withMedia } from "../lib/media";
import { mapEmbedUrl } from "./mapEmbed";

import { RentalSpecs } from "./RentalSpecs";
import venuePhotos from "./venuePhotos.json";

const venueDefaults: Record<string, string> = {
  "/images/30.webp": "/venues/auditorium-stage.webp",
  "/images/23.webp": "/venues/angala-from-above.webp",
  "/images/17.webp": "/venues/arterra-cafe-seating.webp",
};
import { MapLink, VenueMap } from "./VenueMap";
import { Guide } from "./Guide";
import { directory as buildDirectory, special } from "./indexing";
import AcademySchedule, { AdmissionNotes } from "./AcademySchedule";
import Schedule from "./Schedule";
import { Quick, Film, Cafe, ProgrammeLinks, Feedback, hours } from "./Visit";
import Footer from "./Footer";
import { useState, useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LazyMotion, m } from "motion/react";
import {
  type Item,
  type Catalog,
  href,
  safe,
  instant,
  past,
  when,
} from "./data";
import { Gallery, Header, Hero } from "./Visual";
import { routes, owner, hireRooms } from "./navigation";
import { Directory, Enquiry, FAQ } from "./Directory";
import { Program, WorkshopRail } from "./Program";
import { ICS, Listing } from "./Events";
import Form from "./Form";
const features = () => import("./motion").then((m) => m.default);
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <LazyMotion features={features}>
      <m.section
        initial={{ y: 0 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true }}
      >
        <h2>{title}</h2>
        {children}
      </m.section>
    </LazyMotion>
  );
}
function HomeEvents({ rows }: { rows: Item[] }) {
  const next = rows
    .filter((r) => r.start && !past(r))
    .sort((a, b) => instant(a.start) - instant(b.start))
    .slice(0, 3);
  return (
    <section
      className="event-guide"
      id="jcac-events"
      aria-labelledby="event-heading"
    >
      <div className="event-heading">
        <h2 id="event-heading">Events at JCAC</h2>
        <Link to="/events/calendar" className="more">
          Event calendar →
        </Link>
      </div>
      {next.length ? (
        <div className="event-dates">
          {next.map((r) => (
            <Link key={r.slug} to={href("events", r)}>
              <time dateTime={r.start}>{when(r)}</time>
              <h3>{r.title}</h3>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      ) : (
        <p>
          New dates will appear here. Explore our festivals, workshops and
          performances below.
        </p>
      )}
      <div className="event-programmes">
        {[
          ["Uttarayana", "Festival schedule", "/uttarayana", 22],
          ["Kala Saptami", "Music and dance", "/festivals/kala-saptami", 23],
          ["Events by JCAC", "Performances", "/programmes/collective", 30],
          ["Workshops", "Hands-on learning", "/workshops", 32],
        ].map(([name, caption, url, img]) => (
          <Link key={url} to={String(url)}>
            <div>
              <img loading="lazy" src={"/images/" + img + "-sm.webp"} alt="" />
            </div>
            <h3>{name}</h3>
            <span>{caption} ↗</span>
          </Link>
        ))}
      </div>
      <div className="event-browse">
        <Link to="/programmes/collective" className="btn">
          Events by JCAC →
        </Link>
        <Link to="/events/guest">Events by Others</Link>
        <Link to="/events/past">Past events</Link>
        <Link to="/gallery/videos">Videos</Link>
      </div>
    </section>
  );
}
function Reviews({ rows }: { rows: Item[] }) {
  const [i, set] = useState(0),
    r = rows[i];
  return (
    <Section title="Community voices">
      <h3>{r.body}</h3>
      {r.title} {r.designation}
      {rows.length > 1 && (
        <button onClick={() => set((i + 1) % rows.length)}>Next →</button>
      )}
    </Section>
  );
}
export default function Site({
  data,
  path: p,
}: {
  data: Catalog;
  path: string;
}) {
  const d: Catalog = {
    ...withMedia(data),
    venues: data.venues.map((v) => ({
      ...v,
      image: venueDefaults[v.image] || v.image,
    })),
  };
  const c = d.site_settings[0],
    home = p === "/",
    aboutPage = d.pages.find((r) => r.slug === "about"),
    about = aboutPage?.image === "/images/34.webp"
      ? { ...aboutPage, image: "/images/about-entrance.webp" }
      : aboutPage,
    founder = d.pages.find((r) => r.slug === "about/founder");
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector("main")?.focus({ preventScroll: true });
  }, []);
  const groups = [
    "pages",
    "events",
    "courses",
    "workshops",
    "festivals",
    "venues",
    "gallery_albums",
  ];
  const table = groups.find((t) => d[t].some((r) => href(t, r) === p)) || "";
  const item = d[table]?.find((r) => href(table, r) === p);
  const titles: Record<string, string> = {
    ...buildDirectory(d).pages,
    ...special,
    ...routes,
    "/festivals": "Events & Festivals",
    "/academy/faculty": "Faculty",
    "/academy": "Aaroha Academy",
    "/workshops": "Workshops",
    "/search": "Search JCAC",
    "/volunteer": "Become a Volunteer",
    "/events/calendar": "Event Calendar",
    "/academy/schedule": "Weekly Schedule",
    "/events": "All Events",
  };
  const introduction = d.introductions?.find((r) => "/" + r.slug === p);
  const front = d.homepage?.[0];
  const title = home
    ? "Jagannatha Centre for Art & Culture"
    : item?.title || introduction?.title || titles[p] || "Page not found";
  const canonical = (import.meta.env.VITE_SITE_URL || location.origin) + p;
  const phone = <a href={"tel:+" + c.phone}>+{c.phone}</a>,
    email = <a href={"mailto:" + c.email}>{c.email}</a>;
  const whatsapp = (text: string) => (
    <a
      className="btn"
      href={"https://wa.me/" + c.phone + "?text=" + encodeURIComponent(text)}
    >
      WhatsApp JCAC ↗
    </a>
  );
  const faculty = (r: Item) =>
    d.faculty.find((f) => f.slug === r.faculty)?.title;
  function mark(r: Item) {
    const brand = r.slug === "kala-saptami" ? "kala" : r.slug;
    return ["kala", "uttarayana", "arterra"].includes(brand) ? (
      <img
        className="programme-mark"
        alt=""
        src={"/brands/" + brand + ".png"}
      />
    ) : null;
  }
  function info(t: string, r: Item) {
    return (
      <>
        <small>
          {r.category} {when(r)} {r.venue}
        </small>
        {t === "pages" ? (
          r.body
            .split("\n\n")
            .map((text: string, i: number) =>
              p === "/about/vision-mission" && i === 0 ? (
                <h3 key={i}>{text}</h3>
              ) : (
                <p key={i}>{text}</p>
              ),
            )
        ) : (
          <>
            {t === "courses" && table === "courses" && <h3>About the class</h3>}
            <p>{r.body}</p>
          </>
        )}
        {t === "courses" && (
          <p>
            {faculty(r)} · Ages {r.age}+<br />
            <span className="course-times">
              {(r.schedule || "").split(/ (?:·|\/|\|) /).map((slot: string) => (
                <span key={slot}>{slot}</span>
              ))}
            </span>
            <br />₹{r.fee} per month · {r.conditions}
          </p>
        )}
        {r.artist} {r.price}
      </>
    );
  }
  function booking(r: Item) {
    if (p === "/festivals/uttarayana" || p === "/events/uttarayana")
      return (
        <Link className="btn utt-cta" to="/uttarayana">
          View Uttarayana timetable →
        </Link>
      );
    if (p === "/festivals/kala-saptami")
      return (
        <Link className="btn utt-cta" to="/kala-saptami">
          View Kala Saptami schedule →
        </Link>
      );
    if (
      r.registration === "closed" ||
      (r.start && past(r)) ||
      (r.deadline && instant(r.deadline, true) < Date.now())
    )
      return <p>Registration closed</p>;
    if (r.registration === "internal" && table === "events")
      return <Form kind={0} item={r} />;
    if (r.ticket && /^https:\/\//.test(r.ticket))
      return (
        <a className="btn" href={r.ticket}>
          Get tickets ↗
        </a>
      );
    return r.registration === "external" && safe(r.link) ? (
      <a className="btn" href={safe(r.link)}>
        Book now ↗
      </a>
    ) : (
      <Link className="btn" to="/contact">
        Contact for registration
      </Link>
    );
  }
  function cards(t: string, rows: Item[] = d[t], archive = false) {
    if (p === "/programmes/collective" && t === "festivals" && rows.length)
      return (
        <div className="programme-pair">
          {rows.map(r => (
            <Link key={r.slug} to={href(t, r)} className="programme-card">
              {r.image && <img className="programme-cover" src={r.image} alt={r.alt || ""} loading="lazy" />}
              <div className="programme-copy">
                <div className="programme-heading">
                  <h3>{r.title}</h3>
                  {mark(r)}
                </div>
                <p>{r.body}</p>
                <span className="programme-action">View details <span aria-hidden="true">→</span></span>
              </div>
            </Link>
          ))}
        </div>
      );
    return rows.length ? (
      <div className={archive ? "cards past-cards" : "cards"}>
        {rows.map((r) => {
          const photo =
            r.image ||
            (archive &&
              (r.category === "Music" ? "/images/10.webp" : "/images/21.webp"));
          const badgeMark = archive || t === "venues";
          return (
            <div key={r.slug} className={r.featured ? "feature" : ""}>
              <Link to={href(t, r)}>
                {photo && (
                  <figure>
                    <img
                      loading="lazy"
                      srcSet={
                        /^\/images\/\d+\.webp$/.test(photo)
                          ? photo.replace(".webp", "-sm.webp") +
                            " 720w, " +
                            photo +
                            " 1920w"
                          : undefined
                      }
                      sizes="(max-width: 760px) 100vw, 100vw"
                      src={photo}
                      alt={r.alt || ""}
                    />
                    {badgeMark && mark(r)}
                  </figure>
                )}
                {!badgeMark && mark(r)}
                <h3>{r.title}</h3>
              </Link>
              {info(t, r)}
              <Link className="more" to={href(t, r)}>
                {t === "courses"
                  ? "Enquire now"
                  : t === "events" && past(r)
                    ? "View highlights"
                    : t === "venues"
                      ? "Explore space"
                      : "View details"}{" "}
                →
              </Link>
            </div>
          );
        })}
      </div>
    ) : (
      <p>More cultural experiences coming soon</p>
    );
  }
  function programmeDates(kind: string) {
    const rows = d.events.filter(r => r.programme === kind && !past(r))
      .sort((a,b)=>instant(a.start)-instant(b.start));
    return rows.length ? <><h2>Scheduled events</h2>{cards("events", rows)}</> : null;
  }
  const events = (archive = false) => (
    <>
      <Listing
        festival={d.uttarayana as unknown as typeof import("./uttarayana.json")}
        rows={d.events.filter((event) => {
          if (p === "/events/calendar") return true;
          if (past(event) !== archive) return false;
          if (p === "/programmes/collective") return event.organiser !== "Guest";
          if (p === "/events/guest") return event.organiser === "Guest";
          return true;
        })}
        archive={archive}
        calendar={p === "/events/calendar"}
        render={(rows) => cards("events", rows, archive)}
      />
      <div className="actions">
        <Link className="btn" to="/events">
          View all events
        </Link>
        <Link to="/events/calendar">Event calendar →</Link>
        <Link to="/events/past">Past events →</Link>
      </div>
    </>
  );
  const gallery = (
    <Gallery photos={d.gallery_images} />
  );
  const academy = (
    <>
      <div className="actions">
        <Link to="/academy/faculty">Meet the faculty →</Link>
        <Link to="/academy/schedule">Weekly schedule →</Link>
      </div>
      <AdmissionNotes />
      {cards("courses")}
    </>
  );
  const roomKey =
    p === "/spaces/vedica" || p === "/venue-hire/auditorium"
      ? "vedika"
      : p === "/spaces/amphitheatre"
        ? "angala"
        : p.startsWith("/spaces/")
          ? p.slice(8)
          : "";
  const keys = hireRooms[p]?.map(name=>name.toLowerCase()) ?? [roomKey];
  const roomImages = d.room_images.filter(photo=>keys.includes(photo.room))
    .filter((photo,i,list)=>list.findIndex(other=>other.image===photo.image)===i);
  const roomGallery = roomImages.length > 0 &&
    (roomImages.length > 1 || !p.startsWith("/spaces/")) && (
      <div className="room-gallery">
        <Gallery
          singleVenue
          photos={roomImages.map((photo) => ({
            ...photo,
            image: photo.image,
            body: "",
          }))}
        />
      </div>
    );
  function detail(r: Item) {
    const tutor =
      table === "courses"
        ? d.faculty.find((f) => f.slug === r.faculty)
        : undefined;
    if (table === "gallery_albums")
      return (
        <Gallery photos={d.gallery_images.filter((a) => a.album === r.slug)} />
      );
    return (
      <>
        <div className="split">
          {r.image && (
            <img
              alt={r.alt || r.title}
              srcSet={
                /^\/images\/\d+\.webp$/.test(r.image)
                  ? r.image.replace(".webp", "-sm.webp") +
                    " 720w, " +
                    r.image +
                    " 1920w"
                  : undefined
              }
              sizes="(max-width: 760px) 100vw, 100vw"
              src={r.image}
            />
          )}
          <div>
            {mark(r)}
            {info(table, r)}
            {table === "venues" && <RentalSpecs path={p} />}
            {table === "pages" ? (
              <div className="story-copy">
                {r.description
                  ?.split("\n\n")
                  .map((text: string, i: number) =>
                    p === "/about/vision-mission" && i === 0 ? (
                      <h3 key={i}>{text}</h3>
                    ) : (
                      <p key={i}>{text}</p>
                    ),
                  )}
              </div>
            ) : (
              r.description?.split("\n\n").map((text: string,i: number) => <p key={i}>{text}</p>)
            )}
            {table === "events" && <ICS row={r} />}
            {["events", "workshops", "festivals"].includes(table) && booking(r)}
            {table === "courses" && (
              <>
                {whatsapp("Enquiry about " + r.title)}{" "}
                {r.admission ? (
                  <a
                    className="btn"
                    href={
                      "https://wa.me/" +
                      c.phone +
                      "?text=" +
                      encodeURIComponent(
                        "I would like to register for " + r.title,
                      )
                    }
                  >
                    Ask about registration
                  </a>
                ) : (
                  <p>Admissions closed</p>
                )}
              </>
            )}
            {table === "pages" && (
              <Link
                className="btn"
                to={p === "/about" ? "/about/founder" : "/contact"}
              >
                {p === "/about" ? "Meet the founder" : "Contact JCAC"}
              </Link>
            )}
          </div>
        </div>
        {r.album && (
          <Gallery
            photos={d.gallery_images.filter((a) => a.album === r.album)}
          />
        )}
        {table === "courses" && (
          <>
            {tutor && (
              <div className="aaroha-tutor">
                {tutor.image && <img src={tutor.image} alt={tutor.title} />}
                <div>
                  <small>
                    {r.category} · {r.title} teacher
                  </small>
                  <h3>{tutor.title}</h3>
                  {tutor.qualifications && (
                    <p>
                      <strong>Qualifications</strong> {tutor.qualifications}
                    </p>
                  )}
                  {tutor.bio && <p>{tutor.bio}</p>}
                </div>
              </div>
            )}
            <AdmissionNotes />
            <Form kind={1} item={r} />
          </>
        )}
        {table === "venues" && p === "/venue-hire/amphitheatre" && hireRooms[p] && (
          <>
            <h2>Open-air amphitheatres</h2>
            <div className="directory-links">
              {hireRooms[p].map((room) => {
                const url = "/spaces/" + room.toLowerCase();
                return (
                  <Link key={room} to={url}>
                    <span>
                      {room}
                      <RentalSpecs path={url} compact />
                    </span>
                    <span aria-hidden="true">↗</span>
                  </Link>
                );
              })}
            </div>
          </>
        )}
        {table === "venues" && roomGallery}
        {table === "venues" && p !== "/spaces/arterra" && <Form kind={2} item={r} />}
      </>
    );
  }
  const curatorProfiles = (
    <div className="curator-profiles">
      {d.curators?.map(person => (
        <details key={person.slug}>
          <summary>{person.title}<span aria-hidden="true" /></summary>
          <div className="curator-bio">
            {person.image && <img src={person.image} alt={person.title} width="180" />}
            <div>
              {person.body?.split("\n\n").map((paragraph: string, i: number) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>
        </details>
      ))}
    </div>
  );
  const directory = (
    <>
      <Directory
        intro={introduction?.body}
        path={p}
        contact={c}
        photos={roomImages} supporters={d.supporter_logos} patrons={d.patrons}
      />
      {!p.startsWith("/spaces/") && roomGallery}
    </>
  );
  const photos = (categories: string[]) => (
    <Gallery
      photos={d.gallery_images.filter((r) => categories.includes(r.category))}
    />
  );

  const parent = owner(p);
  const navigate = useNavigate();
  const backButton = <button type="button" className="page-back" onClick={() =>
                  window.history.state?.idx > 0 ? navigate(-1) :
                    navigate(parent && parent !== p && routes[parent] ? parent : "/")
                }>← Back</button>;
  function page() {
    if (["/500", "/503", "/offline"].includes(p))
      return (
        <a className="btn" href="/">
          Return home
        </a>
      );
    if (
      special[p] ||
      p === "/sitemap" ||
      p === "/categories" ||
      p.startsWith("/categories/")
    )
      return <Guide path={p} data={d} />;
    if (p === "/about" && item)
      return (
        <>
          {detail(about ?? item)}
          {directory}
        </>
      );
    if (p === "/programmes/collective")
      return (
        <>
          <ProgrammeLinks />
          {introduction?.body?.split("\n\n").map((text: string,i: number) => <p key={i}>{text}</p>)}
          <h2>Weekly programmes and annual festivals</h2>
          {cards("festivals")}
          <h2>Events</h2>
          {events()}
        </>
      );
    if (item)
      return (
        <>
          {detail(item)}
          {p === "/about/founder" && item.awards && (
            <>
              <h2>Awards</h2>
              <p>{item.awards}</p>
            </>
          )}
          {p === "/spaces/arterra" && <Cafe />}
        </>
      );
    switch (p) {
      case "/uttarayana":
        return (
          <Schedule
            rows={d.uttarayana as unknown as typeof import("./uttarayana.json")}
          />
        );
      case "/kala-saptami":
        return <KalaSchedule />;
      case "/feedback":
        return <Feedback contact={c} />;
      case "/visit/map":
        return <VenueMap />;
      case "/visit/facilities":
        return (
          <>
            {directory}
            <div className="actions">
              <MapLink />
              <Link to="/spaces">Explore spaces →</Link>
              <Link to="/venue-hire/enquiry">Venue enquiry →</Link>
            </div>
          </>
        );
      case "/gallery/art":
        return (
          <>
            <p>Explore sculpture and exhibitions at JCAC.</p>
            <Gallery
              photos={d.gallery_images.filter(
                (r) =>
                  r.category === "Exhibitions" || /sculpture/i.test(r.title),
              )}
            />
          </>
        );
      case "/events/guest":
        return (
          <>
            {events()}
            <Link className="more" to="/spaces">
              Host an event at JCAC →
            </Link>
          </>
        );
      case "/faq":
        return <FAQ />;
      case "/about/partners":
        return (
          <>
            {directory}
            {cards(
              "workshops",
              d.workshops.filter((r) => /Bram Studio/i.test(r.title)),
            )}
          </>
        );
      case "/programmes/exhibitions":
        return (
          <>
            {directory}
            {programmeDates("Exhibition")}
            {photos(["Exhibitions"])}
          </>
        );
      case "/academy/theatre":
        return <>{directory}{photos(["Theatre"])}</>;
      case "/academy/visual-arts":
      case "/academy/short-courses":
        return directory;
      case "/programmes":
        return (
          <>
            {directory}
            <h2>What’s On</h2>
            {events()}
          </>
        );
      case "/spaces/vedica":
      case "/venue-hire/auditorium":
        return directory;
      case "/venue-hire/enquiry":
        return <Enquiry contact={c} venues={d.venues} />;
      case "/gallery/photos":
        return gallery;
      case "/gallery/videos":
        return <VideoGallery rows={d.videos} />;
      case "/gallery/highlights":
        return (
          <>
            {photos(["Festivals", "Music", "Theatre"])}
            <h2>Event archive</h2>
            {events(true)}
          </>
        );
      case "/visit/location":
        return (
          <div className="split">
            <div>
              <h2>Find JCAC</h2>
              <MapLink />
              <p>{c.body}</p>
              <div className="actions">
                <a
                  className="btn"
                  href="https://maps.app.goo.gl/TTShJHz87MBRPSdJ9"
                >
                  Google Maps ↗
                </a>
                {phone}
              </div>
            </div>
            <iframe
              title="JCAC location"
              width="100%"
              height="380"
              src={mapEmbedUrl}
            />
          </div>
        );
      case "/events/current":
      case "/events":
      case "/events/calendar":
      case "/events/past":
        return events(p.endsWith("past"));
      case "/academy":
        return (
          <>
            {directory}
            {academy}
          </>
        );
      case "/academy/schedule":
        return <AcademySchedule data={d} />;
      case "/about/curators":
        return curatorProfiles;
      case "/about/team":
      case "/academy/faculty":
        return (
          <>
            {p === "/about/team" && founder && (
              <>
                <Link className="line" to="/about/founder">
                  Founder · {founder.title} →
                </Link>
                <h2>Curators</h2>
                {curatorProfiles}
                <h2>Teaching faculty</h2>
              </>
            )}
            {d.faculty.filter((f) =>
              p !== "/about/team" || f.title !== "Sylvester James (tentative)"
            ).map((f) => {
              const taught = d.courses.filter((r) => r.faculty === f.slug);
              return (
                <div className="line teacher-row" key={f.slug}>
                  {f.image && <img width="124" height="148" src={f.image} alt={f.title} />}
                  <div className="teacher-info">
                    <h3>{f.title}</h3>
                    {!taught.some((course) => course.title === f.body) && f.body}{" "}
                    {f.qualifications} {f.bio}
                  </div>
                  {taught.length > 0 && (
                    <div className="teacher-links">
                      {taught.map((r) => (
                        <Link key={r.slug} to={href("courses", r)}>
                          {r.title} →
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        );
      case "/academy/dance":
      case "/academy/music":
        return cards(
          "courses",
          d.courses.filter((r) => r.category === title),
        );
      case "/spaces":
        return (
          <>
            {directory}
            <MapLink />
            {cards("venues")}
            <h2>Around the centre</h2>
            <Gallery
              photos={venuePhotos.filter((photo) =>
                ["Campus", "Arterra Café"].includes(photo.category),
              )}
            />
          </>
        );
      case "/programmes/residencies":
        return <>{directory}{programmeDates("Artist residency")}</>;
      case "/festivals":
        return <>{programmeDates("Festival")}{cards("festivals")}</>;
      case "/workshops":
        return <>{programmeDates("Workshop")}{cards("workshops")}</>;
      case "/gallery":
        return (
          <>
            {directory}
            {cards("gallery_albums")}
            {gallery}
          </>
        );
      case "/volunteer":
        return (
          <>
            {whatsapp("Hello JCAC, I would like to volunteer.")}
            <Form kind={4} />
          </>
        );
      case "/contact":
        return (
          <>
            <div className="split">
              <div>
                <h3>Visit JCAC</h3>
                <p>{hours}</p>

                <p>{c.body}</p>
                {email}
                <br />
                {phone}
                <div className="actions">
                  {whatsapp("Hello JCAC")}
                  <a href="https://maps.app.goo.gl/TTShJHz87MBRPSdJ9">
                    Directions ↗
                  </a>
                </div>
                <iframe
                  loading="lazy"
                  title="JCAC location"
                  width="100%"
                  height="310"
                  src={mapEmbedUrl}
                />
              </div>
              <Form kind={3} />
            </div>
            <h2>Plan your visit</h2>
            <Directory
              path="/contact"
              contact={c}
              intro={d.introductions?.find((r) => r.slug === "visit")?.body}
            />
          </>
        );
      default:
        if (routes[p]) return directory;
        return <Guide path={p} data={d} />;
    }
  }
  const description =
    item?.seo || item?.body || title + " · Explore the arts at JCAC Mysuru.";
  return (
    <>
      <title>{title + " | JCAC Mysuru"}</title>
      {(special[p] || title === "Page not found") && (
        <meta name="robots" content="noindex" />
      )}
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta
        property="og:image"
        content={new URL(item?.image || "/images/15.webp", canonical).href}
      />
      <script type="application/ld+json">
        {JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Jagannatha Centre for Art & Culture",
            telephone: c.phone,
            email: c.email,
          },
          ...(!home
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "BreadcrumbList",
                  itemListElement: ["Home", title].map((name, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    name,
                    item: i ? canonical : new URL("/", canonical).href,
                  })),
                },
              ]
            : []),
          ...(table === "events"
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "Event",
                  name: title,
                  startDate: item?.start,
                  location: item?.venue,
                },
              ]
            : []),
        ]).replaceAll("<", "\\u003c")}
      </script>
      <Header data={d} path={p} />
      <main className={home ? "home" : ""} tabIndex={-1}>
        {home ? (
          <>
            <Hero poster={d.hero_slides[0]?.image} />
            <Quick data={d} />
            <Discover />
            <section className="culture-feature">
              <div>
                <small>Explore by interest</small>
                <h2>
                  Find your <em>place</em>
                </h2>
                <div
                  role="group"
                  className="discover-links"
                  aria-label="Explore by interest"
                >
                  {[
                    ["Art & Creativity", "/gallery"],
                    ["Music & Dance", "/academy"],
                    ["Cultural Heritage", "/festivals"],
                    ["Community & Learning", "/volunteer"],
                  ].map(([name, to]) => (
                    <Link key={to} to={to}>
                      {name}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  ))}
                </div>
              </div>
              <Film link={front?.film} />
            </section>
            {[about, founder].map(
              (r, i) =>
                r && (
                  <section className="split" key={r.slug}>
                    <img
                      loading="lazy"
                      alt={r.title}
                      srcSet={
                        /^\/images\/\d+\.webp$/.test(r.image)
                          ? r.image.replace(".webp", "-sm.webp") +
                            " 720w, " +
                            r.image +
                            " 1920w"
                          : undefined
                      }
                      sizes="(max-width: 760px) 100vw, 100vw"
                      src={r.image}
                    />
                    <div>
                      <small>{i ? "Founder’s message" : "Our story"}</small>
                      <h2>{r.title}</h2>
                      <p>{r.body.split("\n\n")[0]}</p>
                      <Link className="more" to={"/" + r.slug}>
                        {i ? "Read the dedication" : "Discover our story"} →
                      </Link>
                      {i === 1 && (
                        <>
                          <p>{founder?.awards}</p>
                          <Link className="more" to="/about/curators">
                            Curators →
                          </Link>
                        </>
                      )}
                    </div>
                  </section>
                ),
            )}
            <HomeEvents rows={d.events} />
            <Program rows={d.courses} />
            <Section title="Our Spaces">
              {cards("venues", d.venues.map(venue => ({
                ...venue,
                body: homeVenueSummaries[venue.slug] ?? venue.body,
              })))}
            </Section>
            <WorkshopRail rows={d.workshops} />
            <Section title="Signature programmes">{cards("festivals")}</Section>
            <section className="inside" id="inside-jcac">
              <div className="inside-title">
                <div>
                  <small>Photo journal</small>
                  <h2>Inside JCAC</h2>
                </div>
                <Link to="/gallery">Full gallery ↗</Link>
              </div>
              <Gallery photos={d.gallery_images.filter(photo => photo.album)} journal />
            </section>
            <Section title="Past Events">{events(true)}</Section>
            {!!d.testimonials?.length && <Reviews rows={d.testimonials} />}
            <section className="banner">
              <h2>{front?.title}</h2>
              <div className="actions">
                <Link className="btn" to="/volunteer">
                  Become a Volunteer
                </Link>
                <Link to="/academy">Explore our classes</Link>
                <Link to="/contact">Contact Us</Link>
              </div>
            </section>
            <section className="newsletter whatsapp-community" aria-labelledby="community-title">
              <div>
                <small>WhatsApp community</small>
                <h2 id="community-title">Join JCAC Community</h2>
                <p>
                  For regular event updates — performances, festivals,
                  exhibitions and workshops at JCAC Mysuru.
                </p>
                <p className="community-contacts">
                  Or call{" "}
                  <a href="tel:+917899033303">78990 33303</a>
                  {" / "}
                  <a href="tel:+917022033303">70220 33303</a>
                  <span aria-hidden="true"> · </span>
                  <a href="mailto:info@jcacmysuru.com">info@jcacmysuru.com</a>
                </p>
              </div>
              <div className="community-action">
                <a
                  className="community-btn"
                  href="https://chat.whatsapp.com/BpQPY59mHEJ7xXKQQ4D7NQ"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={20} aria-hidden="true" />
                  <span>Join WhatsApp Community ↗</span>
                </a>
                <span className="community-note">
                  Direct updates · Performances, festivals &amp; workshops
                </span>
              </div>
            </section>
          </>
        ) : p === "/uttarayana" || p === "/kala-saptami" || p === "/academy/schedule" ? (
          <> <div className="schedule-back">{backButton}</div>{page()}</>
        ) : p === "/spaces/arterra" ? (
          <ArterraPage item={item} />
        ) : (
          <>
            <section
              className={
                p === "/programmes" ? "banner programmes-banner" : "banner"
              }
            >
              <div className="crumbs">
                {backButton}
                <Link to="/">Home</Link>
                {parent !== p && routes[parent] && (
                  <>
                    <Link to={parent}>{routes[parent]}</Link>
                  </>
                )}
                <span>{title}</span>
              </div>
              <h1>{title}</h1>
              {p === "/spaces/arterra" && (
                <div className="cafe-tagline">
                  Coffee <span>•</span> Culture <span>•</span> Community
                </div>
              )}
            </section>
            <section>{page()}</section>
          </>
        )}
      </main>
      <Footer contact={c} venues={d.venues} />
    </>
  );
}

const homeVenueSummaries: Record<string, string> = {
  vedika: "Enjoy live music, dance and theatre in an auditorium designed for clear sound.",
  amphitheatre: "Watch open-air performances in the courtyard or on the rooftop.",
  arterra: "Meet friends for coffee or a continental meal between performances.",
};
