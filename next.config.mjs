import fs from "node:fs";
export default {
  devIndicators: false,
  async redirects() {
    const launch =
      process.env.JCAC_LAUNCH === "1" && process.env.JCAC_MAINTENANCE !== "1"
        ? [{ source: "/", destination: "/coming-soon", permanent: false }]
        : [];
    return [
      ...launch,
      { source: "/programmes/events-festivals", destination: "/programmes/collective", permanent: true },
      { source: "/venue-hire/studios", destination: "/spaces", permanent: true },
      { source: "/venue-hire", destination: "/spaces", permanent: true },
      { source: "/whats-on", destination: "/programmes", permanent: true },
      { source: "/visit", destination: "/contact", permanent: true },
      { source: "/spaces/amphitheatre", destination: "/venue-hire/amphitheatre", permanent: true },
    ];
  },
  async rewrites() {
    const paths = fs.existsSync("public/web-build/routes.json")
      ? JSON.parse(fs.readFileSync("public/web-build/routes.json", "utf8"))
      : [];
    return {
      beforeFiles: [
        { source: "/design-preview", destination: "/web-build/shell.html" },
        ...[
          "events",
          "academy",
          "workshops",
          "festivals",
          "gallery",
          "spaces",
        ].map((base) => ({
          source: "/" + base + "/entry-:uuid",
          destination:
            process.env.JCAC_MAINTENANCE === "1"
              ? "/api/status?code=503"
              : "/web-build/shell.html",
        })),
        ...[404, 500, 503].map((code) => ({
          source: "/" + code,
          destination: "/api/status?code=" + code,
        })),
        { source: "/offline", destination: "/offline.html" },
        { source: "/sitemap.xml", destination: "/web-build/sitemap.xml" },
        ...[
          "/robots.txt",
          "/ads.txt",
          "/security.txt",
          "/.well-known/security.txt",
        ].map((source) => ({
          source,
          destination: "/api/crawlers?file=" + source.split("/").pop(),
        })),
      ],
      fallback: paths
        .filter((path) => !["/404", "/500", "/503", "/offline"].includes(path))
        .map((path) => ({
          source: path,
          destination:
            process.env.JCAC_MAINTENANCE === "1"
              ? "/api/status?code=503"
              : "/web-build" + (path === "/" ? "" : path) + "/index.html",
        })),
    };
  },
};
