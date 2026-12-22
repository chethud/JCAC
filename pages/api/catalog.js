import utt from "../../src/uttarayana.json";
import fs from "node:fs";
import { valid, sameOrigin, local } from "../../lib/access";
import seed from "../../src/preview.json";
const file = ".jcac/catalog.json";
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const data =
    local && fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : seed;
  data.uttarayana ??= utt;
  if (req.method === "GET") return res.json(data);
  if (!local || req.method !== "POST" || !sameOrigin(req) || !valid(req))
    return res.status(403).end();
  const { table, index, row, previous } = req.body;
  if (
    !Object.hasOwn(data, table) ||
    !Number.isInteger(index) ||
    index < 0 ||
    index > data[table].length ||
    !row?.title?.trim() ||
    !row.slug
  )
    return res.status(400).end();
  if (
    table === "uttarayana" &&
    (!/^[1-5]$/.test(row.day) ||
      !["Free", "Ticketed"].includes(row.admission) ||
      !row.from ||
      !row.until ||
      row.until <= row.from ||
      (row.ticket && !/^https:\/\//.test(row.ticket)))
  )
    return res.status(400).end();
  const old = data[table][index];
  if (JSON.stringify(old) !== JSON.stringify(previous))
    return res.status(409).end();
  if (
    old
      ? old.slug !== row.slug
      : table !== "events" || !/^event-[a-f0-9-]+$/.test(row.slug)
  )
    return res.status(400).end();
  if (
    table === "events" &&
    (!Date.parse(row.start) ||
      !Date.parse(row.end) ||
      Date.parse(row.end) < Date.parse(row.start))
  )
    return res.status(400).end();
  for (const k of ["image", "link", "ticket", "facebook", "instagram"])
    if (row[k] && !/^(https:\/\/|\/(?![\/\\]))/.test(row[k]))
      return res.status(400).end();
  data[table][index] = row;
  fs.mkdirSync(".jcac", { recursive: true });
  fs.writeFileSync(file + ".tmp", JSON.stringify(data, null, 2));
  fs.renameSync(file + ".tmp", file);
  return res.json(data);
}
