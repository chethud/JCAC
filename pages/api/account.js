import { sameOrigin } from "../../lib/access";
import {
  configured,
  command,
  digest,
  secret,
  passwordRecord,
  credential,
} from "../../lib/membership";
import { z } from "zod";
const paths = {
  verify: "verify-account",
  reset: "password-reset",
  subscribe: "coming-soon",
  unsubscribe: "unsubscribe",
  preferences: "email-preferences",
};
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const reply = (status, message) => res.status(status).json({ message });
  if (req.method !== "POST" || !sameOrigin(req))
    return reply(403, "Use the form on the JCAC website.");
  const { purpose, token, password, frequency } = req.body || {};
  if (typeof purpose !== "string" || !Object.hasOwn(paths, purpose))
    return reply(400, "Unknown request.");
  const staff = purpose === "verify" || purpose === "reset";
  const env = process.env;
  if (
    !configured ||
    !env.RESEND_API_KEY ||
    !env.JCAC_FROM ||
    !env.JCAC_PUBLIC_ORIGIN ||
    (staff && !env.JCAC_STAFF_EMAIL)
  )
    return reply(
      503,
      "Email service is not configured. Please contact JCAC for help.",
    );
  try {
    if (token) {
      const invalid = () =>
        reply(400, "This link is invalid or has expired. Request a new link.");
      if (typeof token !== "string" || !/^([a-f0-9]{64})$/.test(token))
        return invalid();
      if (
        purpose === "reset" &&
        (typeof password !== "string" ||
          password.length < 12 ||
          password.length > 128)
      )
        return reply(400, "Use 12 to 128 characters.");
      if (
        purpose === "preferences" &&
        !["weekly", "monthly", "off"].includes(frequency)
      )
        return reply(400, "Choose a frequency.");
      const raw = await command(
        "GETDEL",
        "jcac:link:" + purpose + ":" + digest(token),
      );
      if (!raw) return invalid();
      const record = JSON.parse(raw);
      if (staff) {
        if (
          record.email !== env.JCAC_STAFF_EMAIL ||
          record.version !== digest(await credential())
        )
          return invalid();
        if (purpose === "reset")
          await command(
            "SET",
            "jcac:staff:password",
            await passwordRecord(password),
          );
        else await command("SET", "jcac:staff:verified", record.email);
      } else {
        const value =
          purpose === "unsubscribe"
            ? "off"
            : purpose === "subscribe"
              ? "monthly"
              : frequency;
        await command(
          "HSET",
          "jcac:newsletter",
          record.email,
          JSON.stringify({
            frequency: value,
            updated: new Date().toISOString(),
          }),
        );
      }
      return reply(200, "Saved.");
    }
    const email = staff
      ? env.JCAC_STAFF_EMAIL
      : String(req.body.email || "")
          .trim()
          .toLowerCase();
    if (!z.string().email().max(254).safeParse(email).success)
      return reply(400, "Check the email address.");
    const origin = new URL(env.JCAC_PUBLIC_ORIGIN);
    if (origin.protocol !== "https:" && origin.hostname !== "127.0.0.1")
      throw Error();
    const ip = (
      req.headers["x-vercel-forwarded-for"] ||
      req.socket.remoteAddress ||
      ""
    ).split(",")[0];
    const count = await command(
      "INCR",
      "jcac:limit:" + digest(ip) + ":" + Math.floor(Date.now() / 600000),
    );
    if (count === 1)
      await command(
        "EXPIRE",
        "jcac:limit:" + digest(ip) + ":" + Math.floor(Date.now() / 600000),
        610,
      );
    if (
      count > 10 ||
      !(await command(
        "SET",
        "jcac:cooldown:" + digest(email),
        "1",
        "EX",
        60,
        "NX",
      ))
    )
      return reply(429, "Please wait before requesting another link.");
    const code = secret();
    const link = new URL("/" + paths[purpose], origin);
    link.hash = "token=" + code;
    await command(
      "SET",
      "jcac:link:" + purpose + ":" + digest(code),
      JSON.stringify({
        email,
        version: staff ? digest(await credential()) : undefined,
      }),
      "EX",
      900,
    );
    const title = {
      reset: "Reset your staff password",
      verify: "Verify your staff email",
      subscribe: "Confirm your subscription",
      unsubscribe: "Confirm unsubscribe",
      preferences: "Manage your newsletter preferences",
    }[purpose];
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.JCAC_FROM,
        to: [email],
        subject: "JCAC · " + title,
        text:
          title +
          " within 15 minutes using this single-use link.\n\n" +
          link.href +
          "\n\nIf you did not request this, ignore this email.",
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!sent.ok) throw Error();
    return reply(200, "Check your inbox for a link valid for 15 minutes.");
  } catch {
    return reply(503, "The service is unavailable. Please try again later.");
  }
}
