import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { db, tables, forms, past } from "./data";
import PreviewAdmin from "./PreviewAdmin";
const routes: Record<string, string> = {
  dashboard: "dashboard",
  events: "events",
  courses: "courses",
  faculty: "faculty",
  workshops: "workshops",
  festivals: "festivals",
  spaces: "venues",
  gallery: "gallery_images",
  albums: "gallery_albums",
  registrations: forms[0],
  enquiries: forms[3],
  "course-enquiries": forms[1],
  "venue-enquiries": forms[2],
  volunteers: forms[4],
  newsletter: forms[5],
  testimonials: "testimonials",
  announcements: "announcements",
  "hero-slides": "hero_slides",
  pages: "pages",
  media: "media_assets",
  settings: "site_settings",
};
const extra: Record<string, string> = {
  events:
    "category description venue artist price start end deadline capacity registration link album featured",
  courses: "category faculty age schedule fee conditions admission featured",
  faculty: "bio qualifications",
  workshops: "start end registration link venue",
  festivals: "start end registration link",
  gallery_images: "album category",
  announcements: "link",
  testimonials: "designation",
  site_settings: "phone email instagram facebook",
};
type Row = Record<string, any>;
export default function Admin() {
  const [authorized, set] = useState(false),
    [msg, say] = useState(""),
    [recover, reset] = useState(location.hash.includes("type=recovery"));
  const path = useLocation().pathname.split("/")[2] || "dashboard",
    go = useNavigate(),
    client = useQueryClient();
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") reset(true);
      if (!session) {
        set(false);
        client.clear();
        return;
      }
      setTimeout(async () => {
        const result = await db!.rpc("is_admin");
        set(result.data === true);
        if (!result.data) say("Administrator access required.");
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [client]);
  useEffect(() => {
    if (authorized && path === "login" && !recover)
      go("/admin/dashboard", { replace: true });
  }, [authorized, path, recover, go]);
  return (
    <section>
      <meta name="robots" content="noindex" />
      <title>Administration | JCAC</title>
      <Link to="/">← JCAC Mysuru</Link>
      {!db ? (
        import.meta.env.PROD ? (
          <PreviewAdmin />
        ) : (
          <p>Local preview · connect Supabase to enable administration.</p>
        )
      ) : !authorized || recover ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              email = String(f.get("email")),
              password = String(f.get("password"));
            const { error } = recover
              ? await db!.auth.updateUser({ password })
              : await db!.auth.signInWithPassword({ email, password });
            say(error ? "Unable to authenticate. Check your details." : "");
            if (!error) reset(false);
          }}
        >
          <h2>Administrator</h2>
          {!recover && (
            <label>
              Email
              <input name="email" type="email" required />
            </label>
          )}
          <label>
            {recover ? "New password" : "Password"}
            <input name="password" type="password" minLength={8} required />
          </label>
          <button className="btn">{recover ? "Update" : "Sign in"}</button>{" "}
          {!recover && (
            <button
              type="button"
              onClick={async (e) => {
                const email = String(
                  new FormData(e.currentTarget.form!).get("email"),
                );
                const { error } = await db!.auth.resetPasswordForEmail(email, {
                  redirectTo: location.origin + "/admin/login",
                });
                say(
                  error
                    ? "Check your email address."
                    : "Check your inbox for recovery instructions.",
                );
              }}
            >
              Reset password
            </button>
          )}
          <output>{msg}</output>
        </form>
      ) : (
        <div className="grid lg:grid-cols-[200px_1fr] gap-8">
          <div className="flex flex-wrap lg:flex-col gap-2 capitalize">
            {Object.keys(routes).map((k) => (
              <Link key={k} to={"/admin/" + k}>
                {k.replaceAll("-", " ")}
              </Link>
            ))}
            <button className="btn" onClick={() => db!.auth.signOut()}>
              Log out
            </button>
          </div>
          <Manager key={path} table={routes[path] || "dashboard"} />
        </div>
      )}
    </section>
  );
}
async function read(t: string) {
  const all: Row[] = [];
  for (let i = 0; ; i += 500) {
    const { data, error } = await db!
      .from(t)
      .select("*")
      .order("created_at", { ascending: false })
      .order("id")
      .range(i, i + 499);
    if (error) throw error;
    all.push(...data);
    if (data.length < 500) return all;
  }
}
function Manager({ table: t }: { table: string }) {
  const [row, edit] = useState<Row | null>(null),
    [q, search] = useState(""),
    [page, set] = useState(0),
    [msg, say] = useState("");
  const inbox = forms.includes(t),
    dash = t === "dashboard";
  const { data, isError, refetch } = useQuery({
    queryKey: ["admin", t],
    queryFn: async () =>
      Promise.all(
        (dash ? ["events", "courses", ...forms] : [t]).map(async (name) => ({
          name,
          rows: await read(name),
        })),
      ),
  });
  if (!data) return <p>{isError ? "Cannot load records" : "Loading…"}</p>;
  if (dash)
    return (
      <div>
        <h2>Dashboard</h2>
        {data.map(({ name, rows }) => (
          <div className="line" key={name}>
            {name.replaceAll("_", " ")}{" "}
            {name.includes("enquiries")
              ? "pending"
              : name === "events"
                ? "upcoming"
                : name === "courses"
                  ? "published"
                  : ""}
            <b>
              {
                rows.filter((r) =>
                  name === "events"
                    ? r.published && !past(r.data)
                    : name === "courses"
                      ? r.published
                      : name.includes("enquiries")
                        ? r.status === "pending"
                        : true,
                ).length
              }
            </b>
          </div>
        ))}
        <h3>Recent submissions</h3>
        {data
          .slice(2)
          .flatMap((d) => d.rows)
          .sort((a, b) => b.created_at.localeCompare(a.created_at))
          .slice(0, 6)
          .map((r) => (
            <p key={r.id}>
              {r.created_at} · {r.data.email}
            </p>
          ))}
      </div>
    );
  const rows = data[0].rows.filter((r) =>
    JSON.stringify(r).toLowerCase().includes(q.toLowerCase()),
  );
  async function finish(result: { error: unknown }) {
    if (result.error)
      return say(
        "Change failed. Check fields, duplicate slugs or linked records.",
      );
    edit(null);
    say("Saved");
    await refetch();
  }
  async function upload(files: FileList) {
    for (const [i, file] of Array.from(files).entries()) {
      say("Uploading " + (i + 1) + " / " + files.length);
      try {
        if (
          file.size > 5242880 ||
          !["image/png", "image/jpeg", "image/webp"].includes(file.type)
        )
          throw Error();
        const bmp = await createImageBitmap(file),
          canvas = document.createElement("canvas"),
          scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
        canvas.width = bmp.width * scale;
        canvas.height = bmp.height * scale;
        canvas
          .getContext("2d")!
          .drawImage(bmp, 0, 0, canvas.width, canvas.height);
        bmp.close();
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/webp", 0.86),
        );
        const path = crypto.randomUUID() + ".webp",
          bucket = db!.storage.from("media");
        if (!blob || (await bucket.upload(path, blob)).error) throw Error();
        const image = bucket.getPublicUrl(path).data.publicUrl;
        if (row) {
          edit({ ...row, data: { ...row.data, image } });
          say("Uploaded. Save the record.");
          return;
        }
        if (
          (
            await db!.from(t).insert({
              data: { image, title: file.name, alt: file.name, path },
              position: i,
            })
          ).error
        )
          throw Error();
      } catch {
        say("Upload failed. Use PNG, JPEG or WebP up to 5 MB.");
        return;
      }
    }
    say("Uploaded as drafts");
    await refetch();
  }
  const uploader = (
    <label
      className="block border border-dashed p-5"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        upload(e.dataTransfer.files);
      }}
    >
      Drop images or select files
      <input
        type="file"
        multiple={!row}
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => upload(e.target.files!)}
      />
    </label>
  );
  return (
    <div className="min-w-0">
      <h2>{t.replaceAll("_", " ")}</h2>
      <output role="status">{msg}</output>
      {row ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const { slug, position, published } = row;
            const patch = {
              slug,
              position,
              published,
              data: { ...row.data, slug },
            };
            await finish(
              await (row.id
                ? db!.from(t).update(patch).eq("id", row.id)
                : db!.from(t).insert(patch)),
            );
          }}
        >
          <label>
            Slug
            <input
              required
              pattern="[a-z0-9/\-]+"
              value={row.slug}
              onChange={(e) => edit({ ...row, slug: e.target.value })}
            />
          </label>
          <label>
            Order
            <input
              type="number"
              value={row.position}
              onChange={(e) =>
                edit({ ...row, position: Number(e.target.value) })
              }
            />
          </label>
          {[
            ...new Set([
              "title",
              "body",
              "image",
              "alt",
              "seo",
              ...(extra[t]?.split(" ") || []),
              ...Object.keys(row.data),
            ]),
          ]
            .filter((k) => !["slug", "path"].includes(k))
            .map((k) => {
              const value = row.data[k] ?? "",
                change = (v: unknown) =>
                  edit({ ...row, data: { ...row.data, [k]: v } });
              return (
                <label key={k}>
                  {k}
                  {["featured", "admission"].includes(k) ? (
                    <input
                      type="checkbox"
                      checked={!!value}
                      onChange={(e) => change(e.target.checked)}
                    />
                  ) : k === "registration" ? (
                    <select
                      value={value}
                      onChange={(e) => change(e.target.value)}
                    >
                      {[
                        "",
                        "closed",
                        "contact",
                        "external",
                        ...(t === "events" ? ["internal"] : []),
                      ].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  ) : ["body", "description", "bio"].includes(k) ? (
                    <textarea
                      rows={5}
                      value={value}
                      onChange={(e) => change(e.target.value)}
                    />
                  ) : (
                    <input
                      required={
                        k === "title" ||
                        (t === "events" && k === "start") ||
                        (t === "courses" &&
                          ["schedule", "category"].includes(k))
                      }
                      placeholder={
                        ["start", "end", "deadline"].includes(k)
                          ? "YYYY-MM-DDTHH:mm (IST)"
                          : k === "faculty" || k === "album"
                            ? "Related slug"
                            : ""
                      }
                      value={value}
                      onChange={(e) => {
                        const data = { ...row.data };
                        if (e.target.value) data[k] = e.target.value;
                        else delete data[k];
                        edit({ ...row, data });
                      }}
                    />
                  )}
                </label>
              );
            })}
          {row.data.image && (
            <img width="200" alt="Preview" src={row.data.image} />
          )}
          {uploader}
          <label>
            Published{" "}
            <input
              type="checkbox"
              checked={row.published}
              onChange={(e) => edit({ ...row, published: e.target.checked })}
            />
          </label>
          <button className="btn">Save</button>{" "}
          <button type="button" onClick={() => edit(null)}>
            Cancel
          </button>
        </form>
      ) : (
        <>
          <input
            placeholder="Search records or status"
            value={q}
            onChange={(e) => {
              set(0);
              search(e.target.value);
            }}
          />
          <div className="actions">
            {!inbox ? (
              <button
                onClick={() =>
                  edit({ slug: "", data: {}, published: false, position: 0 })
                }
              >
                New record
              </button>
            ) : (
              <button
                onClick={() => {
                  const records = rows.map((r) => ({
                      ...r.data,
                      status: r.status,
                      created_at: r.created_at,
                    })),
                    keys = [...new Set(records.flatMap(Object.keys))];
                  const csv = [
                    keys,
                    ...records.map((r) => keys.map((k) => r[k])),
                  ]
                    .map((line) =>
                      line
                        .map(
                          (s) =>
                            '"' +
                            String(s ?? "")
                              .replace(/^([\s]*[=+@-])/, "'$1")
                              .replaceAll('"', '""') +
                            '"',
                        )
                        .join(","),
                    )
                    .join("\r\n");
                  const link = document.createElement("a");
                  link.href = URL.createObjectURL(
                    new Blob([csv], { type: "text/csv" }),
                  );
                  link.download = t + ".csv";
                  link.click();
                  URL.revokeObjectURL(link.href);
                }}
              >
                Export CSV
              </button>
            )}
            {page > 0 && (
              <button onClick={() => set(page - 1)}>Previous</button>
            )}
            {rows.length > (page + 1) * 15 && (
              <button onClick={() => set(page + 1)}>Next</button>
            )}
          </div>
          {["media_assets", "gallery_images"].includes(t) && uploader}
          {rows.slice(page * 15, page * 15 + 15).map((r) => (
            <div className="line" key={r.id}>
              {inbox ? (
                <>
                  <div>
                    {Object.entries(r.data).map(([k, v]) => (
                      <div key={k}>
                        {k} · {String(v)}
                      </div>
                    ))}
                  </div>
                  <select
                    value={r.status}
                    onChange={async (e) =>
                      finish(
                        await db!
                          .from(t)
                          .update({ status: e.target.value })
                          .eq("id", r.id),
                      )
                    }
                  >
                    {["pending", "reviewed", "confirmed", "cancelled"].map(
                      (v) => (
                        <option key={v}>{v}</option>
                      ),
                    )}
                  </select>
                </>
              ) : (
                <>
                  {r.data.image && <img width="90" alt="" src={r.data.image} />}
                  <div>
                    {r.data.title} · {r.published ? "Published" : "Draft"}
                    <br />
                    {r.slug}
                  </div>
                  <button onClick={() => edit(r)}>Edit</button>
                  {tables.includes(t) && (
                    <button
                      onClick={async () =>
                        finish(
                          await db!
                            .from(t)
                            .update({ published: !r.published })
                            .eq("id", r.id),
                        )
                      }
                    >
                      {r.published ? "Archive" : "Publish"}
                    </button>
                  )}
                </>
              )}
              <button
                onClick={async () => {
                  if (confirm("Permanently delete this record?"))
                    await finish(await db!.from(t).delete().eq("id", r.id));
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
