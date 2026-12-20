import { createHash, createHmac, timingSafeEqual } from "node:crypto";
export default function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const key = process.env.JCAC_DEMO_HASH?.trim();
  if (!key) return res.status(503).end();
  const sign = (value) =>
    createHmac("sha256", key)
      .update("jcac-preview:" + value)
      .digest("hex");
  const equal = (a, b) =>
    a.length === b.length &&
    timingSafeEqual(Buffer.from(a, "ascii"), Buffer.from(b, "ascii"));
  const cookie = (value, age) =>
    res.setHeader(
      "Set-Cookie",
      "__Host-jcac=" +
        value +
        "; Path=/; Max-Age=" +
        age +
        "; HttpOnly; Secure; SameSite=Strict",
    );
  if (req.method === "GET") {
    const [, expires = "", mac = ""] =
      req.headers.cookie?.match(
        /(?:^|; )__Host-jcac=(\d+)\.([a-f0-9]{64})(?:;|$)/,
      ) || [];
    return res.json({
      ok: Number(expires) > Date.now() && equal(mac, sign(expires)),
    });
  }
  if (
    req.method !== "POST" ||
    req.headers.origin !== "https://" + req.headers.host ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(403).end();
  if (req.body?.logout) {
    cookie("", 0);
    return res.json({ ok: false });
  }
  const hash = createHash("sha256")
    .update(String(req.body?.password || ""))
    .digest("hex");
  if (!equal(hash, key) || req.body?.id !== "jcac-admin")
    return res.status(401).json({ ok: false });
  const expires = String(Date.now() + 3600000);
  cookie(expires + "." + sign(expires), 3600);
  return res.json({ ok: true });
}
