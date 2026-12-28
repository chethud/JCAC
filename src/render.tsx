import { directory, special } from "./indexing";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import Site from "./Site";
import { load } from "./data";
export async function pages() {
  const d = await load();
  const urls = Object.keys({ ...directory(d).pages, ...special });
  return urls.map((path) => [
    path,
    renderToString(
      <StaticRouter location={path}>
        <Site data={d} path={path} />
      </StaticRouter>,
    ),
    !special[path],
  ]);
}
