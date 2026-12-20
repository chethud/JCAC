import { routes } from "./navigation";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import Site from "./Site";
import { load, href } from "./data";
export async function pages() {
  const d = await load();
  const urls = new Set([
    ...Object.keys(routes),
    "/",
    "/events",
    "/events/past",
    "/events/calendar",
    "/academy",
    "/academy/dance",
    "/academy/music",
    "/academy/schedule",
    "/academy/faculty",
    "/gallery",
    "/workshops",
    "/festivals",
    "/contact",
    "/spaces",
    "/volunteer",
    ...[
      "pages",
      "courses",
      "events",
      "workshops",
      "festivals",
      "venues",
      "gallery_albums",
    ].flatMap((t) => d[t].map((r) => href(t, r))),
  ]);
  return [...urls].map((path) => [
    path,
    renderToString(
      <StaticRouter location={path}>
        <Site data={d} path={path} />
      </StaticRouter>,
    ),
  ]);
}
