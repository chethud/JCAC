const folder = process.env.JCAC_CONTENT_DIR || ".jcac";
import utt from "../../src/uttarayana.json";
import fs from "node:fs";
import { valid, sameOrigin, local } from "../../lib/access";
import { command, configured } from "../../lib/membership";
import { update } from "../../lib/studio";
import { withMedia } from "../../lib/media";
import seed from "../../src/preview.json";
const file = folder + "/catalog.json",
  store = "jcac:catalog:v1";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const write = req.method === "POST";
  if (
    req.method !== "GET" &&
    (!write ||
      !sameOrigin(req) ||
      (!local && !configured) ||
      !(await valid(req)))
  )
    return res.status(403).end();
  const raw = local
    ? fs.existsSync(file)
      ? fs.readFileSync(file, "utf8")
      : null
    : configured
      ? await command("GET", store)
      : null;
  const data = withMedia(raw ? JSON.parse(raw) : structuredClone(seed));
  const play = seed.events.find(event => event.slug === "india-after-bhagat-singh");
  if (play && !data.events.some(event => event.slug === play.slug)) {
    data.events.push(structuredClone(play));
  }
  // Apply the approved copy to existing catalogs while retaining later CMS edits.
  for (const [group, slug, fields] of [
    ["pages", "about/founder", { body: "It is with immense joy and pride" }],
    ["pages", "about/vision-mission", { title: "Vision & Mission", body: "A cultural legacy in the making", description: "Celebrating living traditions" }],
    ["venues", "arterra", { body: "Situated within Jagannatha Centre for Art" }],
    ["festivals", "kala-saptami", { title: "Kala Saptami", description: "Kala Saptami is JCAC's flagship" }],
    ["festivals", "uttarayana", { body: "Uttarayana is JCAC's five-day", description: "The festival creates a shared platform" }]
  ]) {
    const entry = data[group]?.find(item => item.slug === slug);
    const updated = seed[group].find(item => item.slug === slug);
    for (const [key, prefix] of Object.entries(fields)) {
      if (entry?.[key]?.startsWith(prefix)) entry[key] = updated[key];
    }
  }
  data.curators ??= structuredClone(seed.curators);
  for (const curator of data.curators) {
    if (curator.slug === "curator-35") {
      if (curator.title === "Sri. Ramanatha S. (‘Ranna’)") curator.title = "Sri Ramnath Seturao";
      curator.body = curator.body?.replace(/^Sri Ramanatha S is/, "Sri Ramnath Seturao is");
    }
    if (!curator.image) {
      curator.image = seed.curators.find(person => person.slug === curator.slug)?.image || "";
    }
  }
  data.uttarayana ??= utt;
  for (const row of data.uttarayana) {
    if (!row.until && /^(Naavu Art Exhibition|Desi Charaka Expo)/.test(row.title)) {
      const session = utt.find(item => item.slug === row.slug);
      if (session) {
        row.from ||= session.from;
        row.until = session.until;
      }
    }
    if (row.title !== "Nritya Rasagrahana" || row.ticket) continue;
    const workshop = utt.find(item => item.slug === row.slug && item.image?.startsWith("/images/nritya-"));
    if (workshop) {
      const { title, body, image, until, admission, ticket } = workshop;
      Object.assign(row, { title, body, image, until, admission, ticket });
    }
  }
  data.introductions ??= structuredClone(seed.introductions);
  // Update only the original copy in existing CMS catalogs.
  const keyboard = data.faculty.find(item => item.slug === "keyboard");
  if (keyboard?.title === "Sylvester James (tentative)") keyboard.title = "To Be Decided";
  for (const [group, slug, original] of [
    ["introductions", "visit/hours", "Contact JCAC from 10 AM to 6 PM IST."],
    ["pages", "privacy-policy", "Submitted details are stored in Supabase"]
  ]) {
    const page = data[group].find(item => item.slug === slug);
    if (page?.body?.startsWith(original)) page.body = seed[group].find(item => item.slug === slug).body;
  }
  data.homepage ??= structuredClone(seed.homepage);
  if (write) {
    const error = update(data, req.body || {});
    if (error)
      return res.status(error.includes("changed") ? 409 : 400).json({ error });
    const json = JSON.stringify(data);
    if (local) {
      fs.mkdirSync(folder, { recursive: true });
      fs.writeFileSync(file + ".tmp", JSON.stringify(data, null, 2));
      fs.renameSync(file + ".tmp", file);
    } else {
      const saved = await command(
        "EVAL",
        "if (redis.call('GET',KEYS[1]) or '') ~= ARGV[1] then return 0 end redis.call('SET',KEYS[1],ARGV[2]) return 1",
        1,
        store,
        raw || "",
        json,
      );
      if (!saved) return res.status(409).end();
    }
  }
  return res.json(data);
}
