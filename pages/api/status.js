export function statusPage(code) {
  const text = {
    404: [
      "Page not found",
      "The address may have changed. Try searching for a class, event or venue.",
    ],
    500: [
      "Something went wrong",
      "We couldn’t load this page. Please try again in a moment.",
    ],
    503: [
      "Back soon",
      "The site is undergoing maintenance. Please try again shortly.",
    ],
  }[code];
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${code} · JCAC Mysuru</title><style>body{margin:0;background:#faf6ed;color:#34151d;font:17px/1.6 system-ui}main{padding:12vh 7vw;max-width:680px;margin:auto}img{width:190px;display:block;margin-bottom:12vh}h1{font:normal clamp(38px,6vw,72px)/1 Georgia;margin:16px 0}b,a{color:#701938}a{display:inline-block;padding:12px 20px 12px 0}</style><main><img src="/brands/jcac.png" alt="JCAC"><b>${code} · MYSURU</b><h1>${text[0]}</h1><p>${text[1]}</p>${code === 404 ? '<a href="/search">Search JCAC</a><a href="/sitemap">Sitemap</a>' : '<a href="">Try again</a>'}<a href="/">Home</a><a href="tel:+917899033303">Call JCAC</a></main></html>`;
}
export default function handler(req, res) {
  const code = [500, 503].includes(Number(req.query.code))
    ? Number(req.query.code)
    : 404;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (code === 503) res.setHeader("Retry-After", "600");
  res.status(code).send(statusPage(code));
}
