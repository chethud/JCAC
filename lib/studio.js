export function youtubeId(link) {
  try {
    const url = new URL(link);
    if (url.protocol !== "https:") return "";
    const host = url.hostname.replace(/^(www|m)\./, "");
    const id =
      host === "youtu.be"
        ? url.pathname.slice(1)
        : host === "youtube.com"
          ? url.pathname === "/watch"
            ? url.searchParams.get("v")
            : url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]
          : "";
    return id && /^[\w-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}
export const fields = {
  videos: "title kind link",
  room_images: "title room image",
  supporter_logos: "title image",
  patrons: "person company",
  introductions: "title body",
  homepage: "title body film",
  pages: "title body description awards image seo",
  hero_slides: "title body image",
  announcements: "title link",
  popups:
    "title enabled firstDay lastDay heading body image alt link buttonText",
  events:
    "title start end venue organiser programme category artist price registration deadline ticket link featured body image",
  uttarayana:
    "title day category from until venue admission ticket body image link",
  festivals: "title body description image",
  workshops: "title registration link body image",
  courses:
    "title category faculty age fee conditions schedule admission body image",
  curators: "title body image",
  faculty: "title body qualifications bio image",
  venues: "title body image",
  gallery_albums: "title body image",
  gallery_images: "title album category alt image",
  site_settings: "title email phone instagram facebook youtube body",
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
  programme: [
    "General",
    "Festival",
    "Workshop",
    "Exhibition",
    "Artist residency",
  ],
  organiser: ["JCAC", "Guest"],
  registration: ["closed", "contact", "external", "internal"],
  day: ["1", "2", "3", "4", "5"],
};
export function options(table, k, data) {
  if (k === "room")
    return "Vedika Chittara Tandava Lasya Ambaka Avasa Nakshathra Angala Navaranga Vistaara Avarana Kalyani Arterra"
      .split(" ")
      .map((name) => [name.toLowerCase(), name]);
  if (k === "kind")
    return [
      ["videos", "YouTube video"],
      ["shorts", "YouTube Short"],
    ];
  if (k === "organiser")
    return [
      ["JCAC", "Events by JCAC"],
      ["Guest", "Events by Others"],
    ];
  if (k === "album")
    return [
      ["", "Photo gallery only"],
      ...data.gallery_albums.map((r) => [r.slug, r.title]),
    ];
  if (k === "faculty") return data.faculty.map((r) => [r.slug, r.title]);
  const values =
    table === "uttarayana" && k === "admission"
      ? ["Free", "Ticketed"]
      : k === "category" && table === "uttarayana"
        ? ["Visual Arts","Exhibition","Dance","Theatre","Dance Workshop","Music","Literature","Literature & Theatre","Games","Film Screening","Performance","Lecture Demonstration","Literature & Music"]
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
      {
        age: 5,
        fee: 0,
        featured: false,
        enabled: true,
        admission: true,
        venue: "JCAC",
      }[k] ??
      "";
  return row;
}
export function popupStatus(r, today) {
  if (!r.enabled) return "Paused";
  if (today < r.firstDay) return "Scheduled";
  if (today > (r.lastDay || r.firstDay)) return "Ended";
  return "Active";
}
export function check(t, r, d) {
  if (
    t === "events" &&
    (!r.start || !r.end || (r.start.length > 10 && r.start === r.end))
  )
    return "Choose a start and a later end time.";
  if (
    t === "videos" &&
    (!youtubeId(r.link) || !["videos", "shorts"].includes(r.kind))
  )
    return "Choose a format and enter a valid YouTube video or Shorts URL.";
  if (t === "homepage" && r.film && !youtubeId(r.film))
    return "Enter a valid YouTube link.";
  if (!r || typeof r.title !== "string" || !r.title.trim())
    return t === "patrons" ? "Enter a name or company." : "Enter a title.";
  for (const k of fields[t].split(" ")) {
    const v = r[k];
    if (v == null) continue;
    if (["age", "fee"].includes(k)) {
      if (!Number.isInteger(v) || v < 0) return "Check the age and fee.";
      continue;
    }
    if (
      k === "enabled" ||
      k === "featured" ||
      (k === "admission" && t === "courses")
    ) {
      if (typeof v !== "boolean") return "Choose a valid status.";
      continue;
    }
    if (typeof v !== "string" || v.length > 50000)
      return "Check the " + k + " field.";
    const choices = options(t, k, d);
    if (choices && !choices.some(([id]) => id === v))
      return "Select a valid " + k + ".";
    if (
      ["image", "link", "ticket", "facebook", "instagram", "youtube"].includes(
        k,
      ) &&
      v
    ) {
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
  if (t === "popups") {
    const validDate = (value) =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value;
    if (
      !validDate(r.firstDay) ||
      (r.lastDay && (!validDate(r.lastDay) || r.lastDay < r.firstDay))
    )
      return "Choose a valid start date and an optional end date on or after it.";
    if (!r.image && !r.heading?.trim() && !r.body?.trim())
      return "Add a poster, heading or message.";
    if (!r.link && r.buttonText?.trim())
      return "Add a destination for the button.";
    if (typeof r.enabled !== "boolean")
      return "Choose whether the pop-up is enabled.";
  }
  if (
    t === "site_settings" &&
    (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email) || !/^\d{8,15}$/.test(r.phone))
  )
    return "Enter a valid email and phone number with country code.";
  if (
    t === "events" &&
    (!["JCAC", "Guest"].includes(r.organiser) ||
      !Number.isFinite(Date.parse(r.start)) ||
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
      ![r.from, r.until].every((v) => v === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) ||
      (r.until && (!r.from || r.until <= r.from)))
  )
    return "Choose a day, venue and valid session times.";
  if (r.registration === "external" && !r.ticket && !r.link)
    return "Add a booking or ticket link.";
  if (
    [
      "hero_slides",
      "gallery_images",
      "room_images",
      "supporter_logos",
    ].includes(t) &&
    !r.image
  )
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
  if (t === "patrons") next.title = next.person || next.company;
  const error = check(t, next, data);
  if (error) return error;
  if (
    t === "videos" &&
    list.some(
      (item) =>
        item.slug !== next.slug &&
        youtubeId(item.link) === youtubeId(next.link),
    )
  )
    return "This video already exists. Edit the existing entry instead.";
  if (!old && ["gallery_images", "videos"].includes(t)) list.unshift(next);
  else list[i] = next;
}
