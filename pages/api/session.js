import { configured, credential, passwordRecord } from "../../lib/membership";
import { createHash, timingSafeEqual } from "node:crypto";
import { valid, sameOrigin, sign, cookieName, local } from "../../lib/access";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const key = await credential();
  if (!key)
    return res
      .status(503)
      .json({ error: "Administrator credentials are missing." });
  if (req.method === "GET")
    return res.json({
      ok: await valid(req),
      local,
      publishing: !local && configured,
    });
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
  const password = String(req.body?.password || "");
  if (password.length > 128) return res.status(401).json({ ok: false });
  const hash = key.includes(".")
    ? await passwordRecord(password, key.split(".")[0])
    : createHash("sha256")
        .update(String(req.body?.password || ""))
        .digest("hex");
  if (
    !/^[a-f0-9]{64}(\.[a-f0-9]{128})?$/.test(key) ||
    !timingSafeEqual(Buffer.from(hash), Buffer.from(key)) ||
    req.body?.id !== "jcac-admin"
  )
    return res.status(401).json({ ok: false });
  const exp = String(Date.now() + 3600000);
  cookie(exp + "." + sign(exp, key), 3600);
  return res.json({ ok: true, local, publishing: !local && configured });
}
