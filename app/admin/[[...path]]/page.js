"use client";
import { useState, useEffect } from "react";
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
  announcements: ["Announcements", Megaphone],
  events: ["Events", CalendarDays],
  uttarayana: ["Uttarayana", CalendarDays],
  festivals: ["Festivals", Music],
  workshops: ["Workshops", Users],
  courses: ["Courses", GraduationCap],
  faculty: ["Faculty", Users],
  venues: ["Spaces", Landmark],
  gallery_albums: ["Albums", Library],
  gallery_images: ["Gallery", Image],
  site_settings: ["Contact details", Settings],
};
const labels = {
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
            ? JSON.parse(sessionStorage.getItem("jcac-studio-preview"))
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
    libraryOpen(false);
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
          <small>Staff access</small>
          <h1>Sign in</h1>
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
          <output>{msg}</output>
          <button disabled={busy} className="primary">
            Sign in <ChevronRight />
          </button>
          <a href="/password-reset">Forgot password?</a>
          <a href="/verify-account">Verify staff email</a>
          <a href="/">Back to website</a>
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
  const matches = list
    .map((r, i) => ({ ...r, i }))
    .filter((r) =>
      query === "missing tickets"
        ? r.admission === "Ticketed" && !r.ticket
        : [r.title, r.body, r.category, r.venue, r.day && "Day " + r.day]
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
          gallery_images: "/gallery",
          site_settings: "/contact",
        }[table] || "/";
  function create(t) {
    if (draft && !confirm("Discard unsaved changes?")) return;
    choose(t);
    pick(data[t].length);
    edit(blank(t, data));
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
      edit(null);
      libraryOpen(false);
      search("");
      pick(
        Math.max(
          0,
          Math.min(
            next[table].length - 1,
            index + (action === "up" ? -1 : action === "down" ? 1 : 0),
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
              {[0, 5, 11].includes(i) && (
                <small>
                  {i === 0
                    ? "Website"
                    : i === 5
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
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <span>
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
          {dashboard ? (
            <div className="overview">
              <div className="title">
                <h1>Website overview</h1>
                <button className="primary" onClick={() => create("events")}>
                  <Plus />
                  New event
                </button>
              </div>
              {!stored && (
                <p className="hint">
                  Preview mode. Edits stay in this tab until you sign out.
                  Connect storage to publish changes for visitors.
                </p>
              )}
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
                  <h2>Event calendar</h2>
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
                  <h2>Uttarayana</h2>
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
                    {pending.length} missing ticket links <ChevronRight />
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
                    {data.faculty.filter((r) => !r.bio || !r.image).length}{" "}
                    incomplete teacher profiles <ChevronRight />
                  </button>
                  <h2>Quick edits</h2>
                  {[
                    "hero_slides",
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
                <span>{list.length}</span>
                {!fixed.includes(table) && (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => create(table)}
                  >
                    <Plus />
                    Add new
                  </button>
                )}
              </div>
              <div className="workspace">
                <div className="records">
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
                        {r.image && <img src={r.image} alt="" />}
                        <span>
                          {r.title}
                          {(r.day || r.start) && (
                            <sub>
                              {r.day
                                ? "Day " +
                                  r.day +
                                  " · " +
                                  r.from +
                                  " · " +
                                  r.admission
                                : r.start}
                            </sub>
                          )}
                        </span>
                        <ChevronRight />
                      </button>
                    ))}
                    {!matches.length && (
                      <p>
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
                        <h2>{row.title || "Untitled"}</h2>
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
                              title={action}
                              aria-label={action}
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
                      {fields[table].split(" ").map((k) => {
                        if (
                          (k === "awards" && row.slug !== "about/founder") ||
                          (k === "ticket" && row.admission === "Free")
                        )
                          return null;
                        const v = row[k] ?? (k === "featured" ? false : ""),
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
                          table === "site_settings" && k === "body"
                            ? "Address"
                            : table === "uttarayana" && k === "body"
                              ? "Artist or speaker"
                              : k === "admission" && table === "courses"
                                ? "Admissions open"
                                : (table === "homepage"
                                    ? {
                                        title: "Volunteer banner heading",
                                        body: "Newsletter introduction",
                                        image: "Film poster",
                                        link: "Instagram reel URL",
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
                            "start",
                            "end",
                            "from",
                            "until",
                            "age",
                            "fee",
                            "email",
                            "phone",
                          ].includes(k),
                        };
                        return (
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
                            key={k}
                          >
                            <label>
                              {label}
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
                                  onChange={(e) => change(k, e.target.checked)}
                                />
                              ) : long ? (
                                <textarea
                                  {...input}
                                  rows={Math.min(
                                    12,
                                    Math.max(3, Math.ceil(v.length / 72)),
                                  )}
                                />
                              ) : (
                                <input
                                  {...input}
                                  type={
                                    date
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
                                    onClick={() => libraryOpen(!library)}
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
                            {k === "ticket" && table === "uttarayana" && !v && (
                              <p className="hint">
                                Visitors will see “Ticketed · Booking link
                                pending”.
                              </p>
                            )}
                          </div>
                        );
                      })}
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
                  <p role="status">{msg}</p>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
