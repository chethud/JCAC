import { useState } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { directory, special } from "./indexing";
import type { Catalog } from "./data";
import { owner, routes } from "./navigation";
import { AccountForm } from "./AccountForm";
const popular = [
  "/events",
  "/uttarayana",
  "/academy/schedule",
  "/visit/location",
  "/contact",
];
export function Guide({ data, path }: { data: Catalog; path: string }) {
  const { pages, categories, text } = directory(data);
  const [params, setParams] = useSearchParams();
  const [query, set] = useState(params.get("q") || "");
  const location = useLocation();
  const q = query.trim().toLowerCase();
  const urls = Object.keys(pages);
  function links(list: string[]) {
    return (
      <div className="directory-links">
        {list.map((url) => (
          <Link key={url} to={url}>
            {pages[url] || special[url]}
            <span aria-hidden="true">↗</span>
          </Link>
        ))}
      </div>
    );
  }
  if (path === "/search") {
    const results = urls.filter((url) =>
      q
        .split(/\s+/)
        .every((word) =>
          [pages[url], url, text[url]].join(" ").toLowerCase().includes(word),
        ),
    );
    return (
      <>
        <form
          className="finder"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setParams(q ? { q: query.trim() } : {});
          }}
        >
          <input
            type="search"
            aria-label="Search JCAC"
            placeholder="Events, classes or spaces"
            value={query}
            onChange={(e) => set(e.target.value)}
          />
          <button className="btn">Search</button>
        </form>
        <h2 role="status">
          {!q
            ? "Popular pages"
            : results.length
              ? results.length +
                " " +
                (results.length === 1 ? "result" : "results")
              : "No results found"}
        </h2>
        {q && !results.length && (
          <p>Try a shorter phrase, such as “dance”, or explore these pages.</p>
        )}
        {links(q && results.length ? results : popular)}
        <Link className="more" to="/sitemap">
          Browse all pages →
        </Link>
      </>
    );
  }
  if (path === "/sitemap") {
    const groups = new Map<string, string[]>();
    for (const url of [
      ...urls,
      "/search",
      "/email-preferences",
      "/unsubscribe",
      "/password-reset",
      "/verify-account",
    ]) {
      const group =
        routes[owner(url)] && owner(url) !== "/"
          ? routes[owner(url)]
          : url.startsWith("/categories")
            ? "Categories"
            : "Visitor links";
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push(url);
    }
    return (
      <div className="site-index">
        {[...groups].map(([name, list]) => (
          <details key={name}>
            <summary>{name}</summary>
            {links(list)}
          </details>
        ))}
      </div>
    );
  }
  if (path === "/categories")
    return links(Object.keys(categories).filter((k) => pages[k]));
  if (categories[path]?.length)
    return (
      <>
        {links(categories[path])}
        <Link to="/categories" className="more">
          All categories →
        </Link>
      </>
    );
  if (path === "/thank-you")
    return (
      <>
        <p>
          {location.state?.sent
            ? (
                {
                  reset: "Your password has been reset.",
                  verify: "Your staff email is verified.",
                  subscribe: "Your newsletter subscription is confirmed.",
                  unsubscribe: "You have been unsubscribed.",
                  preferences: "Your preferences have been saved.",
                } as Record<string, string>
              )[location.state.kind] || "We received your submission."
            : "This page confirms completed requests. Start a new enquiry below."}
        </p>
        {links(["/", "/contact", "/events"])}
      </>
    );
  if (
    [
      "/email-preferences",
      "/unsubscribe",
      "/verify-account",
      "/password-reset",
      "/coming-soon",
    ].includes(path)
  )
    return <AccountForm path={path} email={data.site_settings[0].email} />;
  return (
    <>
      <small>404</small>
      <h2>We couldn’t find that page.</h2>
      {links(["/", "/search", "/sitemap", ...popular])}
    </>
  );
}
