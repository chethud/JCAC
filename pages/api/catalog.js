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
  data.curators ??= structuredClone(seed.curators);
  data.uttarayana ??= utt;
  data.introductions ??= structuredClone(seed.introductions);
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
