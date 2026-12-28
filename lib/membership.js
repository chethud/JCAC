import { createHash, randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
export const configured = !!(
  process.env.JCAC_REDIS_URL && process.env.JCAC_REDIS_TOKEN
);
export async function command(...parts) {
  const url = new URL(process.env.JCAC_REDIS_URL);
  if (url.protocol !== "https:") throw Error("Storage requires HTTPS");
  const r = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.JCAC_REDIS_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(parts),
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  const data = await r.json();
  if (!r.ok || data.error) throw Error("Storage unavailable");
  return data.result;
}
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export const secret = () => randomBytes(32).toString("hex");
export async function passwordRecord(password, salt = secret()) {
  const hash = await derive(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 67108864,
  });
  return salt + "." + hash.toString("hex");
}
export async function credential() {
  return (
    (configured && (await command("GET", "jcac:staff:password"))) ||
    process.env.JCAC_DEMO_HASH?.trim()
  );
}
