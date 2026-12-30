"use client";
import { Fragment, useState, useEffect } from "react";
import { PopupContent } from "../../../src/PopupContent";
import Planner, { todayIST } from "../Planner";
import { withMedia } from "../../../lib/media";
import {
  ArrowUpRight,
  CalendarDays,
  Image,
  FileText,
  GraduationCap,
  GalleryHorizontal,
  Settings,
  Users,
  Music,
  Landmark,
  Megaphone,
  LogOut,
  Plus,
  Search,
  Menu,
  X,
  ChevronRight,
  Save,
  Eye,
  EyeOff,
  Library,
} from "lucide-react";
import {
  popupStatus,
  fields,
  options,
  blank,
  update,
  fixed,
  bases,
} from "../../../lib/studio";
import {
  LayoutDashboard,
  ArrowUp,
  ArrowDown,
  Trash2,
  RotateCcw,
  Upload,
} from "lucide-react";
const sections = {
  homepage: ["Homepage", GalleryHorizontal],
  pages: ["Pages", FileText],
  introductions: ["Page introductions", FileText],
  hero_slides: ["Home slides", GalleryHorizontal],
  popups: ["Pop-up", Megaphone],
  announcements: ["Announcements", Megaphone],
  calendar: ["Event calendar", CalendarDays],
  events: ["Events & programmes", CalendarDays],
  uttarayana: ["Uttarayana", CalendarDays],
  festivals: ["Festivals", Music],
  workshops: ["Workshops", Users],
  courses: ["Courses", GraduationCap],
  curators: ["Curators", Users],
  faculty: ["Faculty", Users],
  venues: ["Spaces", Landmark],
  room_images: ["Facility photos", Image],
  supporter_logos: ["Partner logos", GalleryHorizontal],
  patrons: ["Supporter list", Users],
  gallery_albums: ["Albums", Library],
  gallery_images: ["Photo gallery", Image],
  videos: ["Videos & Shorts", GalleryHorizontal],
  site_settings: ["Contact details", Settings],
};
const labels = {
  youtube: "YouTube channel URL",
  person: "Name",
  company: "Company name",
  kind: "Video format",
  programme: "Programme type",
  artist: "Artist or speaker",
  price: "Admission or ticket price",
  body: "Main text",
  seo: "Search description",
  conditions: "Class frequency",
  fee: "Monthly fee (₹)",
  age: "Minimum age",
  from: "Start time",
  until: "End time",
  bio: "Biography",
  alt: "Image description",
  ticket: "Ticket URL",
  link: "Link URL",
  deadline: "Booking deadline",
  image: "Image URL",
  start: "Starts",
  end: "Ends",
};
const fieldOrder = {
  events:
    "title organiser programme category artist start end venue featured registration price deadline ticket link body image",
  courses:
    "title category faculty age fee conditions admission schedule body image",
};
const groups = {
  events: { start: "Date and venue", registration: "Booking" },
  uttarayana: { from: "Time and admission. Leave both times blank for all day or enter only a start time for an open-ended session." },
  courses: { age: "Enrolment" },
  site_settings: { instagram: "Social media" },
};
const logo = <img className="brand" src="/brands/jcac.png" alt="JCAC" />;
async function api(path, body) {
  const r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => null))?.error ||
        {
          401: "Check your login ID and password.",
          403: "Please sign in again.",
          409: "This record changed. Reload before editing.",
          503: "Login credentials are missing.",
        }[r.status] ||
        "Could not save. Check dates and links.",
    );
  return r.json();
}
export default function Studio() {
  const [filter, setFilter] = useState("");
  const [date, setDate] = useState(todayIST);
  const [returnTo, setReturnTo] = useState("overview");
  const [data, set] = useState(null),
    [local, mode] = useState(true),
    [msg, say] = useState(""),
    [table, choose] = useState("overview"),
    [publishing, publish] = useState(false),
    [library, libraryOpen] = useState(false),
    [index, pick] = useState(0),
    [query, search] = useState(""),
    [open, toggle] = useState(false),
    [visible, show] = useState(false),
    [busy, wait] = useState(true),
    [draft, edit] = useState(null);
  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (event.key === "Escape") toggle(false);
    };
    const wide = matchMedia("(min-width: 1001px)");
    const reset = () => {
      if (wide.matches) toggle(false);
    };
    document.addEventListener("keydown", close);
    wide.addEventListener("change", reset);
    document.querySelector(".nav .mobile")?.focus();
    return () => {
      document.removeEventListener("keydown", close);
      wide.removeEventListener("change", reset);
      document.querySelector("main .mobile")?.focus({ preventScroll: true });
    };
  }, [open]);
  async function init(credentials) {
    wait(true);
    say("");
    try {
      const s = await api("session", credentials);
      if (s.ok) {
        mode(s.local);
        publish(s.publishing);
        if (s.local || s.publishing)
          sessionStorage.removeItem("jcac-studio-preview");
        set(
          !s.local && sessionStorage.getItem("jcac-studio-preview")
            ? withMedia(
                JSON.parse(sessionStorage.getItem("jcac-studio-preview")),
              )
            : await api("catalog"),
        );
      }
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    init();
  }, []);
  function select(t, i = 0) {
    if (draft && !confirm("Discard unsaved changes?")) return;
    if (t !== table)
      setReturnTo(table === "calendar" ? "calendar" : "overview");
    window.scrollTo(0, 0);
    libraryOpen(false);
    if (t !== table) setFilter("");
    choose(t);
    pick(i);
    edit(null);
    toggle(false);
    say("");
    search("");
  }
  useEffect(() => {
    if (!draft) return;
    function warn(e) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft]);
  if (!data)
    return (
      <main className="login">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            init(Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          {logo}
          <div>
            <small>JCAC Content Studio</small>
            <h1>Staff sign in</h1>
          </div>
          <label>
            Login ID
            <input name="id" autoComplete="username" required />
          </label>
          <label>
            Password
            <div className="password">
              <input
                name="password"
                autoComplete="current-password"
                required
                type={visible ? "text" : "password"}
              />
              <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => show(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          <output aria-live="polite">{msg}</output>
          <button disabled={busy} className="primary">
            Sign in <ChevronRight />
          </button>
          <div className="login-help">
            <a href="/password-reset">Forgot password?</a>
            <a href="/verify-account">Verify staff email</a>
          </div>
          <a href="/">
            Back to website <ArrowUpRight />
          </a>
        </form>
        <aside />
      </main>
    );

  const dashboard = table === "overview",
    list = data[table] || [],
    old = list[index],
    row = draft || old,
    stored = local || publishing;
  const change = (k, v) => {
    edit({ ...row, [k]: v });
    say("");
  };
  const filterKey = {
    events: "organiser",
    videos: "kind",
    uttarayana: "day",
    room_images: "room",
    gallery_images: "category",
  }[table];
  const filters = !filterKey
    ? []
    : filterKey === "category"
      ? [...new Set(list.map((r) => r.category).filter(Boolean))]
          .sort()
          .map((v) => [v, v])
      : options(table, filterKey, data);
  const matches = list
    .map((r, i) => ({ ...r, i }))
    .filter((r) => !filter || r[filterKey] === filter)
    .filter((r) =>
      query === "missing tickets"
        ? r.admission === "Ticketed" && !r.ticket
        : [
            r.title,
            r.body,
            r.company,
            r.room,
            r.category,
            r.venue,
            r.start,
            r.kind,
            r.organiser === "Guest" ? "Guest Others" : r.organiser,
            r.day && "Day " + r.day,
          ]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
    );
  const photos = [
    ...new Set(
      Object.values(data)
        .flat()
        .map((r) => r.image)
        .filter(Boolean),
    ),
  ];
  const preview =
    old && bases[table]
      ? bases[table] + old.slug
      : {
          uttarayana: "/uttarayana",
          faculty: "/academy/faculty",
          curators: "/about/curators",
          gallery_images: "/gallery/photos",
          videos: "/gallery/videos",
          calendar: "/events/calendar?month=" + date.slice(0, 7),
          supporter_logos: "/about/partners",
          patrons: "/about/partners",
          room_images:
            "/spaces/" + (row?.room === "vedika" ? "vedica" : row?.room || ""),
          site_settings: "/contact",
        }[table] || "/";
  function create(t, defaults = {}) {
    if (draft && !confirm("Discard unsaved changes?")) return;
    if (t !== table)
      setReturnTo(table === "calendar" ? "calendar" : "overview");
    choose(t);
    window.scrollTo(0, 0);
    setFilter("");
    pick(data[t].length);
    edit({ ...blank(t, data), ...defaults });
    say("");
    search("");
    libraryOpen(false);
    toggle(false);
  }
  async function save(action = "save") {
    if (
      busy ||
      (action === "remove" &&
        !confirm("Remove " + old.title + " from the website?"))
    )
      return;
    const payload = { table, index, row, previous: old, action };
    wait(true);
    try {
      let next = structuredClone(data);
      const reason = update(next, payload);
      if (reason) throw Error(reason);
      if (stored) next = await api("catalog", payload);
      else {
        if (!(await api("session")).ok)
          throw Error("Session expired. Sign in again.");
        sessionStorage.setItem("jcac-studio-preview", JSON.stringify(next));
      }
      set(next);
      setFilter("");
      edit(null);
      libraryOpen(false);
      search("");
      pick(
        Math.max(
          0,
          Math.min(
            next[table].length - 1,
            action === "save"
              ? next[table].findIndex((r) => r.slug === row.slug)
              : index + (action === "up" ? -1 : action === "down" ? 1 : 0),
          ),
        ),
      );
      say(
        local
          ? "Saved locally."
          : publishing
            ? "Published."
            : "Saved in this tab only.",
      );
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
  async function upload(file) {
    if (!file) return;
    if (file.size > 2800000) return say("Choose a photo smaller than 2.8 MB.");
    wait(true);
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const result = await api("media", { image });
      change("image", result.url);
      libraryOpen(false);
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
  const upcoming = data.events
    .filter(
      (r) =>
        r.end >=
        new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" }),
    )
    .sort((a, b) => a.start.localeCompare(b.start));
  const pending = data.uttarayana.filter(
    (r) => r.admission === "Ticketed" && !r.ticket,
  );
  return (
    <div className="studio">
      {open && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={open ? "nav open" : "nav"}>
        <header>
          {logo}
          <button
            className="mobile"
            onClick={() => toggle(false)}
            aria-label="Close"
          >
            <X />
          </button>
        </header>
        <nav>
          <button
            disabled={busy}
            aria-pressed={dashboard}
            onClick={() => select("overview")}
          >
            <LayoutDashboard />
            Overview
          </button>
          {Object.entries(sections).map(([t, [name, Icon]], i) => (
            <div key={t}>
              {[0, 6, 14].includes(i) && (
                <small>
                  {i === 0
                    ? "Website"
                    : i === 6
                      ? "Programmes"
                      : "Library & settings"}
                </small>
              )}
              <button
                aria-pressed={table === t}
                disabled={busy}
                onClick={() => select(t)}
              >
                <Icon />
                {name}
              </button>
            </div>
          ))}
        </nav>
        <button
          onClick={async () => {
            if (draft && !confirm("Discard unsaved changes?")) return;
            await api("session", { logout: true });
            sessionStorage.removeItem("jcac-studio-preview");
            location.replace("/admin/login");
          }}
        >
          <LogOut />
          Sign out
        </button>
      </aside>
      <main inert={open}>
        <header>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <strong className="studio-name">Content Studio</strong>
          <span className={publishing ? "live" : ""}>
            {local
              ? "Local website"
              : publishing
                ? "Live website"
                : "Tab preview only"}
          </span>
          <a
            href={dashboard ? "/" : preview}
            target={stored ? "_blank" : "_self"}
            onClick={(e) => {
              if (!stored && draft && !confirm("Discard unsaved changes?"))
                e.preventDefault();
            }}
          >
            View website <ArrowUpRight />
          </a>
        </header>
        <div className="content">
          {!dashboard && (
            <button
              className="studio-back"
              disabled={busy}
              onClick={() => select(returnTo)}
            >
              ← Back to {returnTo === "calendar" ? "calendar" : "overview"}
            </button>
          )}
          {dashboard ? (
            <div className="overview">
              <div className="title">
                <h1>Website overview</h1>
                <button className="primary" onClick={() => create("events")}>
                  <Plus />
                  New programme
                </button>
              </div>
              {!stored && (
                <p className="hint">
                  Preview mode. Edits stay in this tab until you sign out.
                  Connect storage to publish changes for visitors.
                </p>
              )}
              <div className="studio-actions">
                <button onClick={() => select("calendar")}>
                  <CalendarDays />
                  Manage calendar
                </button>
                <button onClick={() => create("events", { organiser: "JCAC" })}>
                  <Plus />
                  Event by JCAC
                </button>
                <button
                  onClick={() => create("events", { organiser: "Guest" })}
                >
                  <Plus />
                  Event by Others
                </button>
                <button onClick={() => create("gallery_images")}>
                  <Plus />
                  Photo
                </button>
                <button onClick={() => create("videos")}>
                  <Plus />
                  Video or Short
                </button>
              </div>
              <div className="metrics">
                {["events", "uttarayana", "courses", "gallery_images"].map(
                  (t) => {
                    const Icon = sections[t][1];
                    return (
                      <button key={t} onClick={() => select(t)}>
                        <Icon />
                        <strong>{data[t].length}</strong>
                        {sections[t][0]}
                      </button>
                    );
                  },
                )}
              </div>
              <div className="overview-grid">
                <section>
                  <h2>
                    <CalendarDays /> Event calendar
                  </h2>
                  {upcoming.length ? (
                    upcoming.map((r) => (
                      <button
                        key={r.slug}
                        onClick={() => select("events", data.events.indexOf(r))}
                      >
                        {r.title}
                        <time>{r.start}</time>
                      </button>
                    ))
                  ) : (
                    <p>
                      No upcoming events. Add the next performance or workshop
                      to the calendar.
                    </p>
                  )}
                  <button onClick={() => select("events")}>
                    Manage all events <ChevronRight />
                  </button>
                  <h2>
                    <Music /> Uttarayana
                  </h2>
                  <p>22–26 January 2027</p>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        const i = data.uttarayana.findIndex(
                          (r) => +r.day === n,
                        );
                        select("uttarayana", Math.max(i, 0));
                        search("Day " + n);
                      }}
                    >
                      Day {n} · {21 + n} January{" "}
                      <span>
                        {data.uttarayana.filter((r) => +r.day === n).length}{" "}
                        sessions
                      </span>
                    </button>
                  ))}
                </section>
                <section>
                  <h2>Needs attention</h2>
                  <button
                    onClick={() => {
                      select(
                        "uttarayana",
                        Math.max(0, data.uttarayana.indexOf(pending[0])),
                      );
                      search("missing tickets");
                    }}
                  >
                    <span className="count">{pending.length}</span> Missing
                    ticket links <ChevronRight />
                  </button>
                  <button
                    onClick={() =>
                      select(
                        "faculty",
                        Math.max(
                          0,
                          data.faculty.findIndex((r) => !r.bio || !r.image),
                        ),
                      )
                    }
                  >
                    <span className="count">
                      {data.faculty.filter((r) => !r.bio || !r.image).length}
                    </span>{" "}
                    Incomplete teacher profiles <ChevronRight />
                  </button>
                  <h2>Quick edits</h2>
                  {[
                    "hero_slides",
                    "popups",
                    "announcements",
                    "courses",
                    "site_settings",
                  ].map((t) => (
                    <button key={t} onClick={() => select(t)}>
                      {sections[t][0]}
                      <ChevronRight />
                    </button>
                  ))}
                </section>
              </div>
            </div>
          ) : (
            <>
              <div className="title">
                <h1>{sections[table][0]}</h1>
                {table !== "calendar" && <span>{list.length}</span>}
                {table !== "calendar" && !fixed.includes(table) && (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() =>
                      create(table, filter ? { [filterKey]: filter } : {})
                    }
                  >
                    <Plus />
                    Add new
                  </button>
                )}
              </div>
              {table === "calendar" ? (
                <Planner {...{ data, date, setDate, create, select }} />
              ) : (
                <>
                  {table === "popups" && (
                    <p className="hint">
                      Choose one day or an inclusive date range in IST. Leave
                      the end date blank for one day. Visitors see the first
                      enabled match each time they open or reload the website.
                      Use the arrows to set priority.
                    </p>
                  )}
                  {table === "events" && (
                    <p className="hint">
                      Times are in IST. Events appear on the calendar and the
                      selected organiser’s page. Finished events move to Past
                      Events & Archives.
                    </p>
                  )}
                  {table === "videos" && (
                    <p className="hint">
                      Choose a format and paste the YouTube link. Use the arrows
                      to change the display order.
                    </p>
                  )}
                  <div className="workspace">
                    <div className="records">
                      {filters.length > 0 && (
                        <select
                          className="record-filter"
                          aria-label={"Filter by " + filterKey}
                          value={filter}
                          disabled={busy}
                          onChange={(e) => {
                            const value = e.target.value;
                            const found = list.findIndex(
                              (r) => !value || r[filterKey] === value,
                            );
                            if (draft && !confirm("Discard unsaved changes?"))
                              return;
                            setFilter(value);
                            pick(found);
                            edit(null);
                            search("");
                            say("");
                            libraryOpen(false);
                          }}
                        >
                          <option value="">
                            All {sections[table][0].toLowerCase()}
                          </option>
                          {filters.map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      )}
                      <label className="search">
                        <Search />
                        <input
                          type="search"
                          value={query}
                          onChange={(e) => search(e.target.value)}
                          aria-label="Search records"
                          placeholder="Search records"
                        />
                      </label>
                      <div className="items">
                        {matches.map((r) => (
                          <button
                            key={r.slug}
                            disabled={busy}
                            aria-pressed={index === r.i}
                            onClick={() => {
                              select(table, r.i);
                              search(query);
                            }}
                          >
                            {r.image ? (
                              <img loading="lazy" src={r.image} alt="" />
                            ) : (
                              <span className="record-icon">
                                <FileText />
                              </span>
                            )}
                            <span className="record-label">
                              <b>
                                {r.person || r.company || r.title || "Untitled"}
                              </b>
                              {(r.kind ||
                                r.room ||
                                r.company ||
                                (table === "gallery_images" && r.category)) && (
                                <span className="record-meta">
                                  {r.kind || r.room || r.company || r.category}
                                </span>
                              )}
                              {table === "popups" && (
                                <span className="record-meta">
                                  {popupStatus(r, todayIST())} · {r.firstDay}
                                  {r.lastDay && " – " + r.lastDay}
                                </span>
                              )}
                              {(r.day || r.start) && (
                                <span className="record-meta">
                                  {r.day
                                    ? "Day " +
                                      r.day +
                                      " · " +
                                      (r.from || "All day") +
                                      " · " +
                                      r.admission
                                    : (r.organiser === "Guest"
                                        ? "Others"
                                        : "JCAC") +
                                      " · " +
                                      r.start.replace("T", " ")}
                                </span>
                              )}
                            </span>
                            <ChevronRight />
                          </button>
                        ))}
                        {!matches.length && (
                          <p role="status">
                            {list.length
                              ? "No matching records."
                              : "Add your first record."}
                          </p>
                        )}
                      </div>
                    </div>
                    {row ? (
                      <form
                        className="editor"
                        onSubmit={(e) => {
                          e.preventDefault();
                          save();
                        }}
                      >
                        <header>
                          <div>
                            <small>{old ? "Edit record" : "New record"}</small>
                            <h2>
                              {row.person ||
                                row.company ||
                                row.title ||
                                "Untitled"}
                            </h2>
                          </div>
                          {old && !fixed.includes(table) && (
                            <div className="tools">
                              {[
                                ["up", ArrowUp],
                                ["down", ArrowDown],
                                ["remove", Trash2],
                              ].map(([action, Icon]) => (
                                <button
                                  key={action}
                                  type="button"
                                  title={
                                    {
                                      up: "Move up",
                                      down: "Move down",
                                      remove: "Delete record",
                                    }[action]
                                  }
                                  aria-label={
                                    {
                                      up: "Move up",
                                      down: "Move down",
                                      remove: "Delete record",
                                    }[action]
                                  }
                                  disabled={
                                    busy ||
                                    !!draft ||
                                    (action === "up" && !index) ||
                                    (action === "down" &&
                                      index === list.length - 1) ||
                                    (action === "remove" &&
                                      bases[table] &&
                                      !old.slug.startsWith("entry-") &&
                                      table !== "events")
                                  }
                                  onClick={() => save(action)}
                                >
                                  <Icon />
                                </button>
                              ))}
                            </div>
                          )}
                        </header>
                        <fieldset disabled={busy} className="fields">
                          {(fieldOrder[table] || fields[table])
                            .split(" ")
                            .map((k) => {
                              if (
                                (k === "awards" &&
                                  row.slug !== "about/founder") ||
                                (k === "ticket" && row.admission === "Free")
                              )
                                return null;
                              const v =
                                  row[k] ??
                                  {
                                    featured: false,
                                    film: "https://youtu.be/IA7dJQvZYZc",
                                    youtube:
                                      "https://www.youtube.com/@jcacmysuru",
                                    programme: "General",
                                  }[k] ??
                                  "",
                                opts = options(table, k, data),
                                date = ["start", "end", "deadline"].includes(k),
                                long =
                                  [
                                    "body",
                                    "description",
                                    "bio",
                                    "awards",
                                    "schedule",
                                    "seo",
                                  ].includes(k) ||
                                  (k === "title" && table === "hero_slides");
                              const label =
                                table === "popups"
                                  ? {
                                      title: "Name in CMS only",
                                      enabled: "Enable pop-up",
                                      firstDay: "Start date (IST)",
                                      lastDay: "End date (optional)",
                                      heading: "Heading",
                                      body: "Message",
                                      image: "Poster or image",
                                      alt: "Image description",
                                      link: "Destination URL or site path",
                                      buttonText: "Button label (optional)",
                                    }[k]
                                  : table === "uttarayana" && k === "link"
                                    ? "Event or Instagram URL"
                                    : table === "videos" && k === "link"
                                      ? "YouTube URL"
                                      : table === "site_settings" &&
                                          k === "body"
                                        ? "Address"
                                        : table === "uttarayana" && k === "body"
                                          ? "Artist or speaker"
                                          : k === "admission" &&
                                              table === "courses"
                                            ? "Admissions open"
                                            : (table === "homepage"
                                                ? {
                                                    title:
                                                      "Volunteer banner heading",
                                                    body: "Newsletter introduction",
                                                    film: "Featured YouTube video URL",
                                                  }[k]
                                                : null) ||
                                              labels[k] ||
                                              k[0].toUpperCase() + k.slice(1);
                              const input = {
                                name: k,
                                value:
                                  date && v.length === 10
                                    ? v + (k === "start" ? "T00:00" : "T23:59")
                                    : v,
                                onChange: (e) =>
                                  change(
                                    k,
                                    ["age", "fee"].includes(k)
                                      ? e.target.value === ""
                                        ? ""
                                        : Number(e.target.value)
                                      : e.target.value,
                                  ),
                                required: [
                                  "title",
                                  "firstDay",
                                  "start",
                                  "end",
                                  "age",
                                  "fee",
                                  "email",
                                  "phone",
                                ].includes(k),
                              };
                              const group =
                                groups[table]?.[k] ||
                                (k === "image" ? "Media" : "");
                              return (
                                <Fragment key={k}>
                                  {group && <h3 className="wide">{group}</h3>}
                                  <div
                                    className={
                                      long ||
                                      [
                                        "title",
                                        "image",
                                        "ticket",
                                        "link",
                                        "alt",
                                      ].includes(k)
                                        ? "wide"
                                        : ""
                                    }
                                  >
                                    <label>
                                      <span>
                                        {label}
                                        {input.required && (
                                          <i aria-hidden="true"> *</i>
                                        )}
                                      </span>
                                      {opts ? (
                                        <select {...input}>
                                          {opts.map(([id, name]) => (
                                            <option key={id} value={id}>
                                              {name}
                                            </option>
                                          ))}
                                        </select>
                                      ) : typeof v === "boolean" ? (
                                        <input
                                          type="checkbox"
                                          checked={v}
                                          onChange={(e) =>
                                            change(k, e.target.checked)
                                          }
                                        />
                                      ) : long ? (
                                        <textarea
                                          {...input}
                                          rows={Math.min(
                                            12,
                                            Math.max(
                                              3,
                                              Math.ceil(v.length / 72),
                                            ),
                                          )}
                                        />
                                      ) : (
                                        <input
                                          {...input}
                                          type={
                                            ["firstDay", "lastDay"].includes(k)
                                              ? "date"
                                              : date
                                                ? "datetime-local"
                                                : ["from", "until"].includes(k)
                                                  ? "time"
                                                  : ["age", "fee"].includes(k)
                                                    ? "number"
                                                    : k === "email"
                                                      ? "email"
                                                      : "text"
                                          }
                                        />
                                      )}
                                    </label>
                                    {k === "image" && (
                                      <>
                                        <div className="photo-actions">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              libraryOpen(!library)
                                            }
                                          >
                                            <Image />
                                            Photo library
                                          </button>
                                          {stored && (
                                            <label>
                                              <Upload />
                                              Upload photo
                                              <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={(e) => {
                                                  upload(e.target.files[0]);
                                                  e.target.value = "";
                                                }}
                                              />
                                            </label>
                                          )}
                                          {v && (
                                            <button
                                              type="button"
                                              onClick={() => change(k, "")}
                                            >
                                              Clear
                                            </button>
                                          )}
                                        </div>
                                        {library ? (
                                          <div className="picker">
                                            {photos.map((src) => (
                                              <button
                                                type="button"
                                                key={src}
                                                onClick={() => {
                                                  change(k, src);
                                                  libraryOpen(false);
                                                }}
                                              >
                                                <img
                                                  loading="lazy"
                                                  alt={src}
                                                  src={src}
                                                />
                                              </button>
                                            ))}
                                          </div>
                                        ) : (
                                          v &&
                                          /^(https:\/\/|\/(?!\/))/.test(v) && (
                                            <img
                                              className="thumb"
                                              src={v}
                                              alt="Selected photo"
                                            />
                                          )
                                        )}
                                      </>
                                    )}
                                    {k === "ticket" &&
                                      table === "uttarayana" &&
                                      !v && (
                                        <p className="hint">
                                          Visitors will see “Ticketed · Booking
                                          link pending”.
                                        </p>
                                      )}
                                  </div>
                                </Fragment>
                              );
                            })}
                          {table === "popups" && (
                            <div className="wide popup-preview">
                              <h3>Visitor preview</h3>
                              {row.image || row.heading || row.body ? (
                                <PopupContent row={row} preview />
                              ) : (
                                <p>
                                  Add an image, a message or both to see the
                                  preview.
                                </p>
                              )}
                              <p className="hint">
                                A destination makes the poster and text
                                clickable. Use a site path such as
                                /events/calendar or an https:// link.
                              </p>
                            </div>
                          )}
                        </fieldset>
                        <footer>
                          <output aria-live="polite">
                            {msg || (draft ? "Unsaved changes" : "")}
                          </output>
                          {draft && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                edit(null);
                                say("");
                                pick(old ? index : 0);
                              }}
                            >
                              <RotateCcw />
                              Cancel
                            </button>
                          )}
                          <button disabled={!draft || busy} className="primary">
                            <Save />
                            {busy
                              ? "Working…"
                              : local
                                ? "Save changes"
                                : publishing
                                  ? "Publish"
                                  : "Save preview"}
                          </button>
                        </footer>
                      </form>
                    ) : (
                      <p className="empty" role="status">
                        {msg || "Select a record or add a new one to begin."}
                      </p>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
