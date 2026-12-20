import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { tables, load, type Catalog } from "./data";

async function session(body?: object) {
  const r = await fetch(
    "/api/session",
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (r.status === 401) return false;
  if (!r.ok) throw Error();
  return (await r.json()).ok === true;
}
export default function PreviewAdmin() {
  const [catalog, set] = useState<Catalog>(),
    [table, choose] = useState("pages"),
    [index, pick] = useState(0),
    [msg, say] = useState("");
  const client = useQueryClient();
  const unavailable = () => say("Login unavailable. Please try again.");
  useEffect(() => {
    let active = true;
    session()
      .then(async (ok) => {
        if (ok) {
          const data = await load();
          if (active) set(data);
        }
      })
      .catch(unavailable);
    return () => {
      active = false;
    };
  }, []);
  const row = catalog?.[table][index];
  function clear() {
    sessionStorage.removeItem("jcac-demo");
    client.clear();
  }
  return !catalog ? (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        try {
          if (await session(fields)) {
            set(await load());
            say("");
          } else say("Check your ID and password.");
        } catch {
          unavailable();
        }
      }}
    >
      <h2>JCAC CMS</h2>
      <p>Preview administrator</p>
      <label>
        Login ID
        <input name="id" autoComplete="username" required />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      <button className="btn">Sign in</button>
      <output>{msg}</output>
    </form>
  ) : (
    <>
      <h2>Content editor</h2>
      <p>
        Changes appear only in this tab. Logging out or closing the tab clears
        your edits.
      </p>
      <div className="actions">
        <Link to="/">View website →</Link>
        <button
          onClick={() => {
            clear();
            location.reload();
          }}
        >
          Reset preview
        </button>
        <button
          onClick={async () => {
            try {
              await session({ logout: true });
              clear();
              set(undefined);
              say("");
            } catch {
              unavailable();
            }
          }}
        >
          Log out
        </button>
      </div>
      <div className="hire-form">
        <label>
          Section
          <select
            value={table}
            onChange={(e) => {
              choose(e.target.value);
              pick(0);
              say("");
            }}
          >
            {tables.map((t) => (
              <option key={t} value={t}>
                {t.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </label>
        <label>
          Record
          <select
            value={index}
            onChange={(e) => {
              pick(Number(e.target.value));
              say("");
            }}
          >
            {catalog[table].map((r, i) => (
              <option key={i} value={i}>
                {r.title || r.slug || i + 1}
              </option>
            ))}
          </select>
        </label>
        {table === "events" && (
          <>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const next = structuredClone(catalog);
                pick(next.events.length);
                next.events.push({
                  slug: "event-" + crypto.randomUUID(),
                  title: "New event",
                  image: "",
                  body: "",
                  category: "Music",
                  venue: "JCAC",
                  start: "",
                  end: "",
                  deadline: "",
                  organiser: "JCAC",
                  ticket: "",
                });
                set(next);
                say("Enter the event details and save to preview.");
              }}
            >
              Add event
            </button>
            <p>
              Use Mysuru time. Events move to the archive after their end time.
              Ticket links close at the booking deadline.
            </p>
          </>
        )}
        {row ? (
          <form
            key={table + index}
            onSubmit={async (e) => {
              e.preventDefault();
              const values = Object.fromEntries(new FormData(e.currentTarget));
              try {
                if (!(await session())) {
                  set(undefined);
                  say("Session expired. Sign in again.");
                  return;
                }
                if (
                  table === "events" &&
                  String(values.end) < String(values.start)
                ) {
                  say("End must follow start.");
                  return;
                }
                const next = structuredClone(catalog);
                Object.assign(next[table][index], values);
                sessionStorage.setItem("jcac-demo", JSON.stringify(next));
                client.setQueryData(["catalog"], next);
                set(next);
                say("Preview saved in this tab.");
              } catch {
                say("Unable to save preview.");
              }
            }}
          >
            {Object.entries(row)
              .filter(
                ([k, v]) =>
                  typeof v === "string" &&
                  ![
                    "slug",
                    "image",
                    "link",
                    "instagram",
                    "facebook",
                    "phone",
                    "email",
                  ].includes(k),
              )
              .map(([k, v]) => (
                <label key={k}>
                  {k === "ticket"
                    ? "Ticket URL (https://)"
                    : k === "deadline"
                      ? "Booking deadline"
                      : k.replaceAll("_", " ")}
                  {table === "events" && k === "organiser" ? (
                    <select name={k} defaultValue={v}>
                      <option>JCAC</option>
                      <option>Guest</option>
                    </select>
                  ) : table === "events" &&
                    ["start", "end", "deadline"].includes(k) ? (
                    <input
                      type="datetime-local"
                      name={k}
                      required={k !== "deadline"}
                      defaultValue={
                        v.length === 10
                          ? v + (k === "start" ? "T00:00" : "T23:59")
                          : v
                      }
                    />
                  ) : k === "ticket" ? (
                    <input
                      type="url"
                      name={k}
                      pattern="https://.+"
                      defaultValue={v}
                    />
                  ) : v.length > 100 || k === "body" ? (
                    <textarea rows={5} name={k} defaultValue={v} />
                  ) : (
                    <input required={k === "title"} name={k} defaultValue={v} />
                  )}
                </label>
              ))}
            <button className="btn">Save preview</button>
          </form>
        ) : (
          <p>No records in this section.</p>
        )}
        <output>{msg}</output>
      </div>
    </>
  );
}
