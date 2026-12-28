import { credential } from "./membership";
import { createHmac, timingSafeEqual } from "node:crypto";
export const local = !process.env.VERCEL;
export const cookieName = local ? "jcac-local" : "__Host-jcac";
export const sign = (value, key) =>
  createHmac("sha256", key)
    .update("jcac-cms:" + value)
    .digest("hex");
export async function valid(req) {
  const key = await credential();
  const [expires, mac] = (req.cookies[cookieName] || "").split(".");
  return (
    !!key &&
    Number(expires) > Date.now() &&
    /^[a-f0-9]{64}$/.test(mac) &&
    timingSafeEqual(Buffer.from(mac), Buffer.from(sign(expires, key)))
  );
}
export function sameOrigin(req) {
  return (
    req.headers.origin ===
      (local ? "http://" : "https://") + req.headers.host &&
    req.headers["content-type"]?.startsWith("application/json")
  );
}
