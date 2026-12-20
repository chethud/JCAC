import { createHash, timingSafeEqual } from "node:crypto";
import {
  valid,
  sameOrigin,
  sign,
  key,
  cookieName,
  local,
} from "../../lib/access";
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!key)
    return res
      .status(503)
      .json({ error: "Administrator credentials are missing." });
  if (req.method === "GET") return res.json({ ok: valid(req), local });
  if (req.method !== "POST" || !sameOrigin(req)) return res.status(403).end();
  function cookie(value, age) {
    res.setHeader(
      "Set-Cookie",
      cookieName +
        "=" +
        value +
        "; Path=/; Max-Age=" +
        age +
        "; HttpOnly; SameSite=Strict" +
        (local ? "" : "; Secure"),
    );
  }
  if (req.body?.logout) {
    cookie("", 0);
    return res.json({ ok: false });
  }
  const hash = createHash("sha256")
    .update(String(req.body?.password || ""))
    .digest("hex");
  if (
    !/^[a-f0-9]{64}$/.test(key) ||
    !timingSafeEqual(Buffer.from(hash), Buffer.from(key)) ||
    req.body?.id !== "jcac-admin"
  )
    return res.status(401).json({ ok: false });
  const exp = String(Date.now() + 3600000);
  cookie(exp + "." + sign(exp), 3600);
  return res.json({ ok: true, local });
}
