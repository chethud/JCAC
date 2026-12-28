export const fields = {
  introductions: "title body",
  homepage: "title body image link",
  pages: "title body description awards image seo",
  hero_slides: "title body image",
  announcements: "title link",
  events:
    "title start end venue organiser category registration deadline ticket link featured body image",
  uttarayana: "title day category from until venue admission ticket body",
  festivals: "title body description image",
  workshops: "title registration link body image",
  courses:
    "title category faculty age fee conditions schedule admission body image",
  faculty: "title body qualifications bio image",
  venues: "title body image",
  gallery_albums: "title body image",
  gallery_images: "title album category alt image",
  site_settings: "title email phone instagram facebook body",
};
export const bases = {
  events: "/events/",
  courses: "/academy/",
  workshops: "/workshops/",
  venues: "/spaces/",
  gallery_albums: "/gallery/",
  festivals: "/festivals/",
  introductions: "/",
  pages: "/",
};
export const fixed = ["site_settings", "pages", "introductions", "homepage"];
export const choices = {
  organiser: ["JCAC", "Guest"],
  registration: ["closed", "contact", "external", "internal"],
  day: ["1", "2", "3", "4", "5"],
};
export function options(table, k, data) {
  if (k === "album" || k === "faculty")
    return data[k === "album" ? "gallery_albums" : "faculty"].map((r) => [
      r.slug,
      r.title,
    ]);
  const values =
    table === "uttarayana" && k === "admission"
      ? ["Free", "Ticketed"]
      : k === "category" && table === "uttarayana"
        ? ["Music", "Theatre", "Dance", "Literature"]
        : k === "category" && table === "courses"
          ? ["Dance", "Music"]
          : choices[k];
  return values?.map((v) => [
    v,
    k === "day" ? "Day " + v + " · " + (21 + Number(v)) + " January 2027" : v,
  ]);
}
export function blank(t, d) {
  const row = { slug: "entry-" + crypto.randomUUID() };
  for (const k of fields[t].split(" "))
    row[k] =
      options(t, k, d)?.[0]?.[0] ??
      { age: 5, fee: 0, featured: false, admission: true, venue: "JCAC" }[k] ??
      "";
  return row;
}
export function check(t, r, d) {
  if (
    t === "homepage" &&
    !/^https:\/\/www\.instagram\.com\/reel\/[a-zA-Z0-9_-]+\/$/.test(r.link)
  )
    return "Enter an Instagram reel URL ending in /.";
  if (!r || typeof r.title !== "string" || !r.title.trim())
    return "Enter a title.";
  for (const k of fields[t].split(" ")) {
    const v = r[k];
    if (v == null) continue;
    if (["age", "fee"].includes(k)) {
      if (!Number.isInteger(v) || v < 0) return "Check the age and fee.";
      continue;
    }
    if (k === "featured" || (k === "admission" && t === "courses")) {
      if (typeof v !== "boolean") return "Choose a valid status.";
      continue;
    }
    if (typeof v !== "string" || v.length > 50000)
      return "Check the " + k + " field.";
    const choices = options(t, k, d);
    if (choices && !choices.some(([id]) => id === v))
      return "Select a valid " + k + ".";
    if (["image", "link", "ticket", "facebook", "instagram"].includes(k) && v) {
      try {
        if (
          (!/^https:\/\//.test(v) &&
            (!/^\/(?!\/)/.test(v) || k === "ticket")) ||
          /[\\\s]/.test(v) ||
          new URL(v, "https://jcac.invalid").protocol !== "https:"
        )
          throw Error();
      } catch {
        return "Enter a valid HTTPS address for " + k + ".";
      }
    }
  }
  if (
    t === "site_settings" &&
    (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email) || !/^\d{8,15}$/.test(r.phone))
  )
    return "Enter a valid email and phone number with country code.";
  if (
    t === "events" &&
    (!Number.isFinite(Date.parse(r.start)) ||
      !Number.isFinite(Date.parse(r.end)) ||
      r.end < r.start ||
      (r.deadline && r.deadline > r.end))
  )
    return "Check the start, end and booking deadline.";
  if (
    t === "uttarayana" &&
    (!r.day ||
      !r.admission ||
      !r.category ||
      !r.venue ||
      ![r.from, r.until].every((v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) ||
      r.until <= r.from)
  )
    return "Choose a day, venue and valid session times.";
  if (r.registration === "external" && !r.ticket && !r.link)
    return "Add a booking or ticket link.";
  if (["hero_slides", "gallery_images"].includes(t) && !r.image)
    return "Choose a photo.";
  if (t === "courses" && (!r.schedule || !r.faculty))
    return "Choose a teacher and enter the schedule.";
}
export function update(
  data,
  { table: t, index: i, action = "save", row, previous },
) {
  if (
    !Object.hasOwn(fields, t) ||
    !Number.isInteger(i) ||
    i < 0 ||
    i > data[t].length
  )
    return "Unknown record.";
  const list = data[t],
    old = list[i];
  if (JSON.stringify(old) !== JSON.stringify(previous))
    return "This record changed. Reload before saving.";
  if (action === "remove") {
    if (
      !old ||
      fixed.includes(t) ||
      (list.length === 1 && ["hero_slides", "courses", "workshops"].includes(t))
    )
      return "Keep at least one record here.";
    if (
      (t === "faculty" && data.courses.some((r) => r.faculty === old.slug)) ||
      (t === "gallery_albums" &&
        data.gallery_images.some((r) => r.album === old.slug))
    )
      return "Move linked courses or images first.";
    if (bases[t] && !old.slug.startsWith("entry-") && t !== "events")
      return "This item is linked from the website and cannot be removed.";
    list.splice(i, 1);
    return;
  }
  if (["up", "down"].includes(action)) {
    const j = i + (action === "up" ? -1 : 1);
    if (!old || !list[j]) return "Cannot move farther.";
    [list[i], list[j]] = [list[j], list[i]];
    return;
  }
  if (
    !row ||
    action !== "save" ||
    (old
      ? old.slug !== row.slug
      : fixed.includes(t) ||
        !/^entry-[a-f0-9-]{36}$/.test(row.slug) ||
        list.some((r) => r.slug === row.slug))
  )
    return "Invalid record.";
  const next = { ...old, slug: row.slug };
  for (const k of fields[t].split(" "))
    if (Object.hasOwn(row, k)) next[k] = row[k];
  if (t === "uttarayana" && next.admission === "Free") next.ticket = "";
  const error = check(t, next, data);
  if (error) return error;
  list[i] = next;
}
