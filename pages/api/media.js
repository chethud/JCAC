const folder = process.env.JCAC_CONTENT_DIR || ".jcac";
import { valid, sameOrigin, local } from "../../lib/access";
import { configured, command, digest } from "../../lib/membership";
import fs from "node:fs";
import sharp from "sharp";
export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };
export default async function media(req, res) {
  if (!local && !configured) return res.status(503).end();
  if (req.method === "GET") {
    const id = req.query.id;
    if (typeof id !== "string" || !/^([a-f0-9]{64})$/.test(id))
      return res.status(404).end();
    const path = folder + "/media/" + id;
    const bytes = local
      ? fs.existsSync(path)
        ? fs.readFileSync(path)
        : null
      : await command("GET", "jcac:media:" + id);
    if (!bytes) return res.status(404).end();
    res.setHeader("Content-Type", "image/webp");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.send(Buffer.from(bytes, "base64"));
  }
  if (req.method !== "POST" || !sameOrigin(req) || !(await valid(req)))
    return res.status(403).end();
  let image;
  try {
    const input = sharp(Buffer.from(req.body.image, "base64"), {
      limitInputPixels: 30000000,
    });
    if (!["jpeg", "png", "webp"].includes((await input.metadata()).format))
      throw Error();
    image = await input
      .rotate()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    return res
      .status(400)
      .json({ error: "Choose a JPG, PNG or WebP under 2.8 MB." });
  }
  const id = digest(image);
  if (local) {
    fs.mkdirSync(folder + "/media", { recursive: true });
    fs.writeFileSync(folder + "/media/" + id, image);
  } else await command("SET", "jcac:media:" + id, image.toString("base64"));
  return res.json({ url: "/api/media?id=" + id });
}
