import fs from "node:fs";
import { build } from "vite";
process.env.VITE_PREVIEW = "true";
await build({ base: "/web-build/", publicDir: false });
await import("./render.mjs");
fs.cpSync("dist", "public/web-build", { recursive: true });
