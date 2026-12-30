import { routes } from "./navigation";
import { href, type Catalog } from "./data";
export const special: Record<string, string> = {
  "/404": "Page not found",
  "/500": "Something went wrong",
  "/503": "Back soon",
  "/offline": "You’re offline",
  "/coming-soon": "Coming soon",
  "/thank-you": "Thank you",
  "/email-preferences": "Email preferences",
  "/unsubscribe": "Unsubscribe",
  "/password-reset": "Reset your password",
  "/verify-account": "Verify your account",
  "/search": "Search JCAC",
};
export const collections = [
  "pages",
  "courses",
  "events",
  "workshops",
  "festivals",
  "venues",
  "gallery_albums",
];
export function directory(d: Catalog) {
  const pages: Record<string, string> = {
    ...routes,
    "/": "Home",
    "/academy/faculty": "Teaching faculty",
    "/academy/schedule": "Weekly class schedule",
    "/festivals": "Signature festivals",
    "/sitemap": "Sitemap",
    "/categories": "Browse by category",
  };
  const text: Record<string, string> = {};
  const tags: Record<string, Set<string>> = Object.create(null);
  for (const t of [...collections, "gallery_images"])
    for (const r of d[t] || []) {
      const url = t === "gallery_images" ? "/gallery/" + (r.album || "photos") : href(t, r);
      if (t !== "gallery_images") pages[url] = r.title;
      text[url] = [
        text[url],
        r.title,
        r.body,
        r.schedule,
        r.venue,
        d.faculty.find((f) => f.slug === r.faculty)?.title,
      ].join(" ");
      if (r.category) (tags[r.category] ??= new Set()).add(url);
    }
  const categories: Record<string, string[]> = {};
  for (const [name, links] of Object.entries(tags)) {
    const url = "/categories/" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    categories[url] = [...links].filter((link) => pages[link]);
    if (categories[url].length) pages[url] = name;
  }
  for (const r of d.introductions || []) {
    pages["/" + r.slug] = r.title;
    text["/" + r.slug] = r.body;
  }
  return { pages, categories, text };
}
