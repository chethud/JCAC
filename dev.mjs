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
