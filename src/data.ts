import { createClient } from "@supabase/supabase-js";
const env = import.meta.env;
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const db = url && key ? createClient(url, key) : null;
export type Item = Record<string, any> & {
  title: string;
  slug: string;
  image: string;
  body: string;
};
export type Catalog = Record<string, Item[]>;
export const tables =
  "site_settings pages hero_slides announcements events courses faculty workshops festivals venues gallery_albums gallery_images testimonials".split(
    " ",
  );
export const forms =
  "event_registrations course_enquiries venue_enquiries contact_enquiries volunteer_applications newsletter_subscribers".split(
    " ",
  );
export async function load(): Promise<Catalog> {
  if (typeof window !== "undefined") {
    const preview = sessionStorage.getItem("jcac-studio-preview");
    if (preview) return JSON.parse(preview);
    const result = await fetch("/api/catalog", { cache: "no-store" });
    if (
      result.ok &&
      result.headers.get("content-type")?.includes("application/json")
    )
      return result.json();
  }
  return (await import("./preview.json")).default;
}
export const day = (date = new Date()) =>
  date.toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
export function instant(s: string, end = false) {
  return Date.parse(
    s.length === 10
      ? s + (end ? "T23:59:59" : "T00:00:00") + "+05:30"
      : s.length === 16 || s.length === 19
        ? s + "+05:30"
        : s,
  );
}
export const past = (r: Item) =>
  instant(r.end || r.start || "1970-01-01", true) < Date.now();
export const when = (r: Item) =>
  r.start
    ? new Date(instant(r.start)).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        ...(r.start.length > 10 ? { timeStyle: "short" } : {}),
      })
    : "";
export const safe = (s: string) =>
  /^(https:\/\/|\/(?![\/\\]))/.test(s) ? s : "";
export const href = (table: string, r: Item) =>
  table === "venues" && r.slug === "amphitheatre"
    ? "/venue-hire/amphitheatre"
    : (({
        pages: "",
        courses: "/academy",
        venues: "/spaces",
        gallery_albums: "/gallery",
      })[table] ?? "/" + table) +
      "/" +
      r.slug;
