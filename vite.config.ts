import tailwind from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default {
  plugins: [tailwind()],
  resolve: {
    alias: { "@brand": fileURLToPath(new URL("./src/brand", import.meta.url)) },
  },
  esbuild: { jsx: "automatic", jsxImportSource: "@brand" },
};
