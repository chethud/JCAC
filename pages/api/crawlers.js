import seed from "../../src/preview.json";
export default function handler(req, res) {
  const origin =
    process.env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "http://127.0.0.1:5200");
  const expires = new Date(Date.now() + 180 * 86400000).toISOString();
  const docs = {
    "robots.txt":
      "User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /web-build/\nAllow: /web-build/assets/\nSitemap: " +
      new URL("/sitemap.xml", origin).href,
    "ads.txt": "placeholder.example.com, placeholder, DIRECT, placeholder",
    "security.txt":
      "Contact: mailto:" +
      (process.env.JCAC_SECURITY_EMAIL || seed.site_settings[0].email) +
      "\nExpires: " +
      expires +
      "\nPreferred-Languages: en",
  };
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  if (!Object.hasOwn(docs, req.query.file)) return res.status(404).end();
  res.send(docs[req.query.file] + "\n");
}
