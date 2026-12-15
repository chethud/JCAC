import Footer from "./Footer";
import { useState, useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Palette, Music, Landmark, Users } from "lucide-react";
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
import { Gallery, Header, Hero, nav } from "./Visual";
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
    ...Object.fromEntries(
      Object.values(nav).flatMap((a) =>
        Object.entries(a).map(([n, u]) => [u, n]),
      ),
    ),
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
  function info(t: string, r: Item) {
    return (
      <>
        <small>
          {r.category} {when(r)} {r.venue}
        </small>
        <p>{r.body}</p>
        {t === "courses" && (
          <p>
            {faculty(r)} · Ages {r.age}+<br />
            {r.schedule}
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
        rows={d.events}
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
  const schedule = (
    <>
      {"Monday Tuesday Wednesday Thursday Friday Saturday Sunday"
        .split(" ")
        .map((day) => (
          <div className="line" key={day}>
            <b>{day}</b>
            <div>
              {d.courses
                .filter((r) => r.schedule.includes(day))
                .map((r) => (
                  <Link key={r.slug} to={href("courses", r)}>
                    {r.title} · {r.schedule.split("·").pop()}
                  </Link>
                ))}
            </div>
          </div>
        ))}
    </>
  );
  const gallery = <Gallery photos={d.gallery_images} />;
  const academy = (
    <>
      <div className="actions">
        <Link to="/academy/dance">Dance →</Link>
        <Link to="/academy/music">Music →</Link>
        <Link to="/academy/schedule">Weekly schedule →</Link>
      </div>
      {cards("courses")}
    </>
  );
  function detail(r: Item) {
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
            {info(table, r)}
            <p>{r.description}</p>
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
                    Register now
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
        {table === "courses" && <Form kind={1} item={r} />}
        {table === "venues" && <Form kind={2} item={r} />}
      </>
    );
  }
  function page() {
    if (item) return detail(item);
    switch (p) {
      case "/events":
      case "/events/calendar":
      case "/events/past":
        return events(p.endsWith("past"));
      case "/academy":
        return academy;
      case "/academy/schedule":
        return schedule;
      case "/academy/faculty":
        return d.faculty.map((f) => (
          <div className="line" key={f.slug}>
            {f.image && <img width="130" src={f.image} alt={f.title} />}
            <div>
              <h3>{f.title}</h3>
              {f.body} {f.qualifications} {f.bio}
            </div>
            {d.courses
              .filter((r) => r.faculty === f.slug)
              .map((r) => (
                <Link key={r.slug} to={href("courses", r)}>
                  {r.title} →
                </Link>
              ))}
          </div>
        ));
      case "/academy/dance":
      case "/academy/music":
        return cards(
          "courses",
          d.courses.filter((r) => r.category === title),
        );
      case "/spaces":
        return cards("venues");
      case "/festivals":
        return cards("festivals");
      case "/workshops":
        return cards("workshops");
      case "/gallery":
        return (
          <>
            {cards("gallery_albums")}
            {gallery}
          </>
        );
      case "/volunteer":
        return <Form kind={4} />;
      case "/contact":
        return (
          <div className="split">
            <div>
              <h3>Visit JCAC</h3>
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
              ...Object.entries(titles).map(([url, name]) => ({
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
            <div className="pillars">
              {[Palette, Music, Landmark, Users].map((Icon, i) => (
                <div key={i}>
                  <Link
                    to={["/gallery", "/academy", "/festivals", "/volunteer"][i]}
                  >
                    <Icon />
                    {
                      [
                        "Art & Creativity",
                        "Music & Dance",
                        "Cultural Heritage",
                        "Community & Learning",
                      ][i]
                    }
                  </Link>
                </div>
              ))}
            </div>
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
                      <p>{r.body.split("In his dedication")[0]}</p>
                      <Link className="more" to={"/" + r.slug}>
                        {i ? "Read the dedication" : "Discover our story"} →
                      </Link>
                    </div>
                  </section>
                ),
            )}
            <Section title="Upcoming Events">{events()}</Section>
            <Program rows={d.courses} />
            <Section title="Our Spaces">{cards("venues")}</Section>
            <WorkshopRail rows={d.workshops} />
            <Section title="Signature Festivals">{cards("festivals")}</Section>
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
        ) : (
          <>
            <section className="banner">
              <Link to="/">Home</Link> / {title}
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
