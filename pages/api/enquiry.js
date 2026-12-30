import { sameOrigin } from "../../lib/access";
import { z } from "zod";

const text = z.string().trim().min(1).max(1000);
const common = z.object({
  consent: z.literal(true),
  website: z.literal("").optional(),
  name: text.max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().regex(/^[+0-9 ]{8,20}$/),
});
const optional = z.string().trim().max(1000).optional();
const schema = z.discriminatedUnion("kind", [
  common.extend({
    kind: z.literal("course"), target: text, age: z.coerce.number().int().positive(),
    batch: optional, guardian: optional, message: text,
  }),
  common.extend({
    kind: z.literal("venue"), target: text, date: z.string().date(),
    attendees: z.coerce.number().int().positive(), type: text, requirements: optional,
  }),
  common.extend({kind: z.literal("contact"), subject: text, message: text}),
]);

export default async function handler(req, res) {
  if (req.method !== "POST" || !sameOrigin(req)) return res.status(403).end();
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).end();
  const {kind, consent, website, ...fields} = parsed.data;
  if (kind === "course" && fields.age < 18 && !fields.guardian)
    return res.status(400).end();
  const key = process.env.WEB3FORMS_ACCESS_KEY;
  if (!key) return res.status(503).end();
  const subject = {course:"Course enquiry", venue:"Venue enquiry", contact:"Contact enquiry"}[kind];
  const message = Object.entries(fields)
    .filter(([k,v]) => v && !["name","email"].includes(k))
    .map(([k,v]) => (k === "target" ? (kind === "course" ? "Course" : "Venue") : k[0].toUpperCase()+k.slice(1)) + ": " + v)
    .join("\n");
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {"Content-Type":"application/json", Accept:"application/json"},
      signal: AbortSignal.timeout(9000),
      body: JSON.stringify({
        access_key: key, subject: "JCAC | " + subject, from_name: "JCAC website",
        name: fields.name, email: fields.email, replyto: fields.email, message,
        consent: fields.age < 18 ? "Parent or guardian agreed" : "Agreed",
      }),
    });
    if (response.ok && (await response.json()).success === true)
      return res.status(200).json({success:true});
  } catch {
    // Never log personal details or the provider's response.
  }
  return res.status(502).end();
}
