import { build, loadEnv } from "vite";
import fs from "node:fs";
const env = loadEnv("production", process.cwd());
if (!env.VITE_SUPABASE_URL && env.VITE_PREVIEW !== "true")
  throw Error("Set Supabase credentials or explicitly set VITE_PREVIEW=true");
globalThis.location = new URL(
  env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "http://localhost:4173"),
);
globalThis.matchMedia = () => ({ matches: false });
await build({ build: { ssr: "src/render.tsx", outDir: ".ssr" } });
const { pages } = await import("./.ssr/render.js");
const tpl = fs.readFileSync("dist/index.html", "utf8");
fs.writeFileSync("dist/shell.html", tpl);
const urls = [],
  paths = [];
for (const [url, html, indexable] of await pages()) {
  if (!/^\/[a-z0-9/-]*$/.test(url) || url.startsWith("//"))
    throw Error("Invalid route");
  const head = [];
  const body = html.replace(
    /<title>.*?<\/title>|<meta [^>]+>|<link [^>]+>/gs,
    (s) => {
      head.push(s);
      return "";
    },
  );
  fs.mkdirSync("dist" + url, { recursive: true });
  fs.writeFileSync(
    "dist" + (url === "/" ? "" : url) + "/index.html",
    tpl
      .replace("</head>", () => head.join("") + "</head>")
      .replace(
        '<div id="root"></div>',
        () => '<div id="root">' + body + "</div>",
      ),
  );
  paths.push(url);
  if (indexable)
    urls.push("<url><loc>" + location.origin + url + "</loc></url>");
}
fs.writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.join("") +
    "</urlset>",
);

fs.writeFileSync("dist/routes.json", JSON.stringify(paths));
