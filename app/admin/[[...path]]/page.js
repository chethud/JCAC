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
const sections = {
  pages: ["Pages", FileText],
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
  alt: "Image description",
  ticket: "Ticket URL",
  link: "Link URL",
  deadline: "Booking deadline",
  image: "Image URL",
  start: "Starts",
  end: "Ends",
  seo: "Search description",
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
      {
        401: "Check your login ID and password.",
        403: "Please sign in again.",
        409: "This record changed. Reload before editing.",
        503: "Login credentials are missing.",
      }[r.status] || "Could not save. Check dates and links.",
    );
  return r.json();
}
export default function Studio() {
  const [data, set] = useState(null),
    [local, mode] = useState(true),
    [msg, say] = useState(""),
    [table, choose] = useState("pages"),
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
        set(
          !s.local && sessionStorage.getItem("jcac-demo")
            ? JSON.parse(sessionStorage.getItem("jcac-demo"))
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
    choose(t);
    pick(i);
    edit(null);
    toggle(false);
    say("");
    search("");
  }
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
          <a href="/">Back to website</a>
        </form>
        <aside />
      </main>
    );
  const list = data[table],
    old = list[index],
    row = draft || old;
  const change = (k, v) => {
    edit({ ...row, [k]: v });
    say("");
  };
  async function save(e) {
    e.preventDefault();
    if (
      table === "uttarayana" &&
      (row.until <= row.from || (row.ticket && !/^https:\/\//.test(row.ticket)))
    )
      return say("Check session times and use an HTTPS ticket link.");
    if (table === "events" && row.end < row.start)
      return say("End must follow start.");
    wait(true);
    try {
      let next;
      if (local)
        next = await api("catalog", { table, index, row, previous: old });
      else {
        if (!(await api("session")).ok)
          throw Error("Session expired. Sign in again.");
        next = structuredClone(data);
        next[table][index] = row;
        sessionStorage.setItem("jcac-demo", JSON.stringify(next));
      }
      set(next);
      edit(null);
      say(local ? "Saved to the local website." : "Saved in this tab.");
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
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
          {Object.entries(sections).map(([t, [name, Icon]], i) => (
            <div key={t}>
              {[0, 3, 9].includes(i) && (
                <small>
                  {i === 0
                    ? "Website"
                    : i === 3
                      ? "Programmes"
                      : "Library & settings"}
                </small>
              )}
              <button aria-pressed={table === t} onClick={() => select(t)}>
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
            sessionStorage.removeItem("jcac-demo");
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
          <span>{local ? "Local website" : "Tab preview"}</span>
          <a href="/" target={local ? "_blank" : "_self"}>
            View website <ArrowUpRight />
          </a>
        </header>
        <div className="content">
          <div className="title">
            <h1>{sections[table][0]}</h1>
            <span>{list.length}</span>
            {table === "events" && (
              <button
                className="primary"
                onClick={() => {
                  if (draft && !confirm("Discard unsaved changes?")) return;
                  pick(list.length);
                  search("");
                  say("");
                  edit({
                    slug: "event-" + crypto.randomUUID(),
                    title: "",
                    start: "",
                    end: "",
                    deadline: "",
                    organiser: "JCAC",
                    venue: "JCAC",
                    category: "Music",
                    ticket: "",
                    image: "",
                    body: "",
                  });
                }}
              >
                <Plus />
                Add event
              </button>
            )}
          </div>
          {!local && <p>Edits stay in this tab until sign-out.</p>}
          <div className="workspace">
            <section className="records">
              <div className="search">
                <Search />
                <input
                  aria-label="Search records"
                  placeholder="Search records"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </div>
              <div className="items">
                {list.map(
                  (r, i) =>
                    r.title.toLowerCase().includes(query.toLowerCase()) && (
                      <button
                        key={r.slug}
                        aria-pressed={i === index}
                        onClick={() => select(table, i)}
                      >
                        {r.image && <img src={r.image} alt="" />}
                        <span>
                          {table === "uttarayana" &&
                            "Day " + r.day + " · " + r.from + " · "}
                          {r.title}
                        </span>
                        <ChevronRight />
                      </button>
                    ),
                )}
                {!list.some((r) =>
                  r.title.toLowerCase().includes(query.toLowerCase()),
                ) && <p>No matching records</p>}
              </div>
            </section>
            {row && (
              <form className="editor" onSubmit={save}>
                <header>
                  <h2>{old?.title || "New event"}</h2>
                </header>
                <div className="fields">
                  {Array.from(new Set(["title", "body", ...Object.keys(row)]))
                    .filter(
                      (k) =>
                        k !== "slug" &&
                        !(k === "ticket" && row.admission === "Free") &&
                        row[k] != null,
                    )
                    .map((k) => {
                      const v = row[k],
                        date = ["start", "end", "deadline"].includes(k),
                        wide = [
                          "title",
                          "body",
                          "description",
                          "image",
                          "bio",
                          "seo",
                          "awards",
                          "ticket",
                        ].includes(k);
                      return (
                        <label key={k} className={wide ? "wide" : ""}>
                          {table === "uttarayana" && k === "body"
                            ? "Artist or programme details"
                            : labels[k] ||
                              k[0].toUpperCase() +
                                k.slice(1).replaceAll("_", " ")}
                          {["body", "description", "bio", "awards"].includes(
                            k,
                          ) ? (
                            <textarea
                              rows={k === "body" ? 6 : 3}
                              value={v}
                              onChange={(e) => change(k, e.target.value)}
                            />
                          ) : table === "uttarayana" &&
                            ["from", "until"].includes(k) ? (
                            <input
                              type="time"
                              required
                              value={v}
                              onChange={(e) => change(k, e.target.value)}
                            />
                          ) : table === "uttarayana" &&
                            ["admission", "day", "category"].includes(k) ? (
                            <select
                              value={v}
                              onChange={(e) => change(k, e.target.value)}
                            >
                              {(k === "day"
                                ? ["1", "2", "3", "4", "5"]
                                : k === "category"
                                  ? ["Dance", "Music", "Theatre", "Literature"]
                                  : ["Free", "Ticketed"]
                              ).map((x) => (
                                <option key={x}>{x}</option>
                              ))}
                            </select>
                          ) : k === "organiser" ? (
                            <select
                              value={v}
                              onChange={(e) => change(k, e.target.value)}
                            >
                              <option>JCAC</option>
                              <option>Guest</option>
                            </select>
                          ) : typeof v === "boolean" ? (
                            <input
                              type="checkbox"
                              checked={v}
                              onChange={(e) => change(k, e.target.checked)}
                            />
                          ) : (
                            <input
                              type={
                                date
                                  ? "datetime-local"
                                  : k === "ticket"
                                    ? "url"
                                    : typeof v === "number"
                                      ? "number"
                                      : "text"
                              }
                              required={
                                k === "title" ||
                                (table === "events" &&
                                  ["start", "end"].includes(k))
                              }
                              value={
                                date && v.length === 10
                                  ? v + (k === "start" ? "T00:00" : "T23:59")
                                  : v
                              }
                              onChange={(e) =>
                                change(
                                  k,
                                  typeof v === "number"
                                    ? Number(e.target.value)
                                    : e.target.value,
                                )
                              }
                            />
                          )}
                        </label>
                      );
                    })}
                  {row.image && row.image.startsWith("/images/") && (
                    <img
                      className="thumb"
                      src={row.image}
                      alt="Current image"
                    />
                  )}
                </div>
                <footer>
                  <output>{msg || (draft ? "Unsaved changes" : "")}</output>
                  <button disabled={!draft || busy} className="primary">
                    <Save />
                    {local ? "Save changes" : "Save preview"}
                  </button>
                </footer>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
