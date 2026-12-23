import AcademySchedule, { AdmissionNotes } from "./AcademySchedule";
import Schedule from "./Schedule";
import { Quick, Film, Cafe, ProgrammeLinks, Feedback, hours } from "./Visit";
import Footer from "./Footer";
import { useState, useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, m } from "motion/react";
import {
  type Item,
  type Catalog,
  href,
  db,
  safe,
  instant,
  past,
  when,
} from "./data";
import { Gallery, Header, Hero } from "./Visual";
import { routes, owner } from "./navigation";
import { Directory, Enquiry, FAQ } from "./Directory";
import { Program, WorkshopRail } from "./Program";
import { ICS, Listing } from "./Events";
import Form from "./Form";
const features = () => import("./motion").then((m) => m.default);
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <LazyMotion features={features}>
      <m.section
        id={title === "Discover JCAC" ? "discover" : undefined}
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
        <h2 id="event-heading">
          Events at <em>JCAC</em>
        </h2>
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
          ["JCAC Collective", "Performances", "/programmes/collective", 30],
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
        <Link to="/events" className="btn">
          Upcoming events →
        </Link>
        <Link to="/events/guest">Guest events</Link>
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
  data: d,
  path: p,
}: {
  data: Catalog;
  path: string;
}) {
  const [query, set] = useState(""),
    c = d.site_settings[0],
    home = p === "/",
    about = d.pages.find((r) => r.slug === "about"),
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
    ...routes,
    "/festivals": "Events & Festivals",
    "/academy/faculty": "Faculty",
    "/academy": "Aaroha Academy",
    "/workshops": "Workshops",
    "/search": "Search JCAC",
    "/volunteer": "Become a Volunteer",
    "/events/calendar": "Event Calendar",
    "/academy/schedule": "Weekly Schedule",
    "/events": "Upcoming Events",
  };
  const title = home
    ? "Jagannatha Centre for Art & Culture"
    : item?.title || titles[p] || "Page not found";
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
              {(r.schedule || "").split(/ (?:·|\/) /).map((slot: string) => (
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
  function cards(t: string, rows: Item[] = d[t]) {
    return rows.length ? (
      <div className="cards">
        {rows.map((r) => (
          <div key={r.slug} className={r.featured ? "feature" : ""}>
            <Link to={href(t, r)}>
              {r.image && (
                <figure>
                  <img
                    loading="lazy"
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
                    alt={r.alt || ""}
                  />
                </figure>
              )}
              {mark(r)}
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
        ))}
      </div>
    ) : (
      <p>More cultural experiences coming soon</p>
    );
  }
  const events = (archive = false) => (
    <>
      <Listing
        rows={
          p === "/events"
            ? d.events.filter((r) => r.start && instant(r.start) > Date.now())
            : d.events
        }
        archive={archive}
        calendar={p === "/events/calendar"}
        render={(rows) => cards("events", rows)}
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
  const gallery = <Gallery photos={d.gallery_images} />;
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
              <p>{r.description}</p>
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
        {table === "venues" && <Form kind={2} item={r} />}
      </>
    );
  }
  const directory = <Directory path={p} contact={c} />;
  const photos = (categories: string[]) => (
    <Gallery
      photos={d.gallery_images.filter((r) => categories.includes(r.category))}
    />
  );
  const current = d.events.filter(
    (r) => r.start && instant(r.start) <= Date.now() && !past(r),
  );
  const parent = owner(p);
  function page() {
    if (p === "/about" && item)
      return (
        <>
          {detail(item)}
          {directory}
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
          {(p === "/festivals/uttarayana" || p === "/events/uttarayana") && (
            <Link className="btn" to="/uttarayana">
              View Uttarayana timetable →
            </Link>
          )}
        </>
      );
    switch (p) {
      case "/uttarayana":
        return (
          <Schedule
            rows={d.uttarayana as unknown as typeof import("./uttarayana.json")}
          />
        );
      case "/feedback":
        return <Feedback contact={c} />;
      case "/visit/facilities":
        return (
          <>
            {directory}
            <div className="actions">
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
            {d.events.some((r) => r.organiser === "Guest" && !past(r)) ? (
              cards(
                "events",
                d.events.filter((r) => r.organiser === "Guest" && !past(r)),
              )
            ) : (
              <p>No upcoming guest events are listed.</p>
            )}
            <Link className="more" to="/venue-hire">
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
      case "/programmes/events-festivals":
        return (
          <>
            <ProgrammeLinks />
            <h2>Weekly programmes and annual festivals</h2>
            {cards("festivals")}
            <h2>Events</h2>
            {events()}
          </>
        );
      case "/programmes/exhibitions":
        return (
          <>
            {directory}
            {photos(["Exhibitions"])}
          </>
        );
      case "/academy/theatre":
        return (
          <>
            {directory}
            {cards(
              "workshops",
              d.workshops.filter((r) => /theatre/i.test(r.title)),
            )}
            {photos(["Theatre"])}
          </>
        );
      case "/academy/visual-arts":
        return (
          <>
            {directory}
            {cards(
              "workshops",
              d.workshops.filter((r) => /Pichwai|Bram|painting/i.test(r.title)),
            )}
          </>
        );
      case "/academy/short-courses":
        return (
          <>
            {directory}
            {cards("workshops")}
          </>
        );
      case "/whats-on":
        return (
          <>
            {directory}
            {events()}
          </>
        );
      case "/events/current":
        return (
          <>
            {current.length ? (
              cards("events", current)
            ) : (
              <p>No events are listed as running right now.</p>
            )}
            <div className="actions">
              <Link to="/events">Upcoming events →</Link>
              <Link to="/events/calendar">Calendar →</Link>
            </div>
          </>
        );
      case "/spaces/vedica":
      case "/venue-hire/auditorium":
        return (
          <>
            {directory}
            {cards(
              "venues",
              d.venues.filter((v) => v.slug === "vedika"),
            )}
          </>
        );
      case "/venue-hire/enquiry":
        return <Enquiry contact={c} venues={d.venues} />;
      case "/gallery/photos":
        return gallery;
      case "/gallery/videos":
        return (
          <>
            <p>Watch these short films on Instagram.</p>
            <div className="directory-links">
              <a href="https://www.instagram.com/reel/DhCl43aSIGZ/">
                Mysuru and JCAC ↗
              </a>
              <a href="https://www.instagram.com/reel/Dg2W3hkAwJD/">
                Kāvyam: The poetry within ↗
              </a>
            </div>
          </>
        );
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
              src={
                import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL ||
                "https://maps.google.com/maps?q=Jagannatha+Centre+Mysuru&output=embed"
              }
            />
          </div>
        );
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
      case "/about/team":
      case "/academy/faculty":
        return (
          <>
            {p === "/about/team" && founder && (
              <>
                <Link className="line" to="/about/founder">
                  Founder · {founder.title} →
                </Link>
                <h2>Teaching faculty</h2>
              </>
            )}
            {d.faculty.map((f) => (
              <div className="line teacher-row" key={f.slug}>
                {f.image && <img width="130" src={f.image} alt={f.title} />}
                <div>
                  <h3>{f.title}</h3>
                  {!d.courses.some(
                    (course) =>
                      course.faculty === f.slug && course.title === f.body,
                  ) && f.body}{" "}
                  {f.qualifications} {f.bio}
                </div>
                {d.courses
                  .filter((r) => r.faculty === f.slug)
                  .map((r) => (
                    <Link key={r.slug} to={href("courses", r)}>
                      {r.title} →
                    </Link>
                  ))}
              </div>
            ))}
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
            {cards("venues")}
          </>
        );
      case "/festivals":
        return cards("festivals");
      case "/workshops":
        return cards("workshops");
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
          <div className="split">
            <div>
              <h3>Visit JCAC</h3>
              <p>{hours}</p>
              <Link className="more" to="/feedback">
                Share feedback →
              </Link>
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
                src={
                  import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL ||
                  "https://maps.google.com/maps?q=Jagannatha+Centre+Mysuru&output=embed"
                }
              />
            </div>
            <Form kind={3} />
          </div>
        );
      case "/search":
        return (
          <>
            <input
              type="search"
              aria-label="Search"
              placeholder="Search courses, events and spaces"
              value={query}
              onChange={(e) => set(e.target.value)}
            />
            {[
              ...Object.entries(titles)
                .filter(
                  ([url]) =>
                    !groups.some((t) => d[t].some((r) => href(t, r) === url)),
                )
                .map(([url, name]) => ({
                  url,
                  name,
                  text: name,
                })),
              ...groups.flatMap((t) =>
                d[t].map((r) => ({
                  url: href(t, r),
                  name: r.title,
                  text: r.title + " " + r.body,
                })),
              ),
            ]
              .filter((r) => r.text.toLowerCase().includes(query.toLowerCase()))
              .map((r) => (
                <Link className="line" key={r.url} to={r.url}>
                  {r.name} →
                </Link>
              ))}
          </>
        );
      default:
        if (routes[p]) return directory;
        return <Link to="/">Return home →</Link>;
    }
  }
  const description =
    item?.seo || item?.body || title + " · Explore the arts at JCAC Mysuru.";
  return (
    <>
      <title>{title + " | JCAC Mysuru"}</title>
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
            {d.hero_slides.length > 0 && <Hero slides={d.hero_slides} />}
            <Quick data={d} />
            <Section title="Discover JCAC">
              <div className="discover">
                {[
                  "Dance",
                  "Music",
                  "Theatre",
                  "Art Exhibitions",
                  "Workshops",
                ].map((n, i) => (
                  <Link
                    key={n}
                    to={
                      [
                        "/academy/dance",
                        "/academy/music",
                        "/gallery?category=Theatre",
                        "/gallery?category=Exhibitions",
                        "/workshops",
                      ][i]
                    }
                  >
                    <img
                      loading="lazy"
                      src={"/images/" + [24, 22, 28, 29, 26][i] + ".webp"}
                      alt=""
                    />
                    <div>
                      <h3>{n}</h3>
                      {
                        [
                          "Classical movement",
                          "Voice & instruments",
                          "On stage",
                          "In the gallery",
                          "Learn by doing",
                        ][i]
                      }{" "}
                      ↗
                    </div>
                  </Link>
                ))}
              </div>
            </Section>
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
              <Film />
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
            <Section title="Our Spaces">{cards("venues")}</Section>
            <WorkshopRail rows={d.workshops} />
            <Section title="Signature programmes">{cards("festivals")}</Section>
            <section className="inside" id="inside-jcac">
              <div className="inside-title">
                <div>
                  <small>Photo journal</small>
                  <h2>
                    Inside <em>JCAC</em>
                  </h2>
                </div>
                <Link to="/gallery">Full gallery ↗</Link>
              </div>
              <Gallery photos={d.gallery_images} journal />
            </section>
            <Section title="Past Events">{events(true)}</Section>
            {!!d.testimonials?.length && <Reviews rows={d.testimonials} />}
            <section className="banner">
              <h2>Be Part of Something Creative.</h2>
              <div className="actions">
                <Link className="btn" to="/volunteer">
                  Become a Volunteer
                </Link>
                <Link to="/academy">Explore our classes</Link>
                <Link to="/contact">Contact Us</Link>
              </div>
            </section>
            <section className="newsletter" aria-labelledby="news-title">
              <div>
                <small>Cultural newsletter</small>
                <h2 id="news-title">
                  Letters from <em>JCAC</em>
                </h2>
                <p>
                  Get news of performances, exhibitions and workshops in Mysuru
                  delivered to your inbox.
                </p>
              </div>
              <Form kind={5} />
            </section>
          </>
        ) : p === "/uttarayana" || p === "/academy/schedule" ? (
          page()
        ) : (
          <>
            <section className="banner">
              <div className="crumbs">
                <Link to="/">Home</Link>
                {parent !== p && routes[parent] && (
                  <>
                    <Link to={parent}>{routes[parent]}</Link>
                  </>
                )}
                <span>{title}</span>
              </div>
              <h1>{title}</h1>
            </section>
            <section>{page()}</section>
          </>
        )}
      </main>
      <Footer contact={c} venues={d.venues} />
      {!db && <div className="preview">Local preview · seed data</div>}
    </>
  );
}
