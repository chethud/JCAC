import { createServer } from "vite";
import { spawn } from "node:child_process";
import { parseArgs } from "node:util";
import { resolve } from "node:path";

const { values } = parseArgs({
  options: {
    port: { type: "string", short: "p", default: process.env.PORT || "5200" },
    host: { type: "string", short: "H", default: "127.0.0.1" },
  },
});
const port = Number(values.port);
const cmsPort = port + 1;
const cmsURL = "http://127.0.0.1:" + cmsPort;
const server = await createServer({
  server: {
    host: values.host,
    port,
    strictPort: true,
    proxy: { "^/(admin|api|_next)(/|$)": { target: cmsURL, ws: true } },
    hmr: { path: "/__jcac_hmr" },
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.jcac/**",
        "**/.next/**",
      ],
    },
  },
  plugins: [
    {
      name: "jcac-catalog-refresh",
      configureServer(vite) {
        vite.middlewares.use(async (req, res, next) => {
          const path = (req.url || "/").split("?")[0].replace(/\/$/, "") || "/";
          if (
            [
              "/robots.txt",
              "/security.txt",
              "/.well-known/security.txt",
              "/ads.txt",
            ].includes(path)
          ) {
            req.url = "/api/crawlers?file=" + path.split("/").pop();
            return next();
          }
          if (["/404", "/500", "/503"].includes(path)) {
            req.url = "/api/status?code=" + path.slice(1);
            return next();
          }
          if (path === "/design-preview") return next();
          if (path === "/offline") {
            req.url = "/offline.html";
            return next();
          }
          if (
            path === "/sitemap.xml" ||
            (req.headers.accept?.includes("text/html") &&
              !/^\/(admin|api|_next|@|src|node_modules|web-build)(\/|$)/.test(
                path,
              ) &&
              !path.includes("."))
          ) {
            try {
              const { directory, special } =
                await vite.ssrLoadModule("/src/indexing.ts");
              const { default: seed } =
                await vite.ssrLoadModule("/src/preview.json");
              const pages = directory(seed).pages;
              if (path === "/sitemap.xml") {
                res.setHeader("Content-Type", "application/xml");
                return res.end(
                  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
                    Object.keys(pages)
                      .map(
                        (url) =>
                          "<url><loc>http://" +
                          values.host +
                          ":" +
                          port +
                          url +
                          "</loc></url>",
                      )
                      .join("") +
                    "</urlset>",
                );
              }
              if (
                !Object.hasOwn(pages, path) &&
                path !== "/programmes/events-festivals" &&
                path !== "/venue-hire/studios" &&
                path !== "/venue-hire" &&
                path !== "/whats-on" &&
                path !== "/spaces/amphitheatre" &&
                !Object.hasOwn(special, path) &&
                !path.includes("/entry-") &&
                !path.startsWith("/events/event-")
              ) {
                req.url = "/api/status?code=404";
                return next();
              }
            } catch (err) {
              return next(err);
            }
          }
          next();
        });
        const catalog = resolve(".jcac/catalog.json");
        vite.watcher.add(catalog);
        vite.watcher.on("all", (event, file) => {
          if (resolve(file) === catalog && ["add", "change"].includes(event))
            vite.ws.send({ type: "full-reload" });
        });
      },
    },
  ],
});
const cms = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "dev",
    "--webpack",
    "-H",
    "127.0.0.1",
    "-p",
    String(cmsPort),
  ],
  { stdio: "inherit" },
);
process.on("exit", () => cms.kill());
cms.on("exit", async (code) => {
  await server.close();
  process.exit(code ?? 1);
});
await server.listen();
server.printUrls();
