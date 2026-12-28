export default function Missing() {
  return (
    <main
      style={{
        maxWidth: 700,
        margin: "12vh auto",
        padding: "6vw",
        lineHeight: 1.7,
      }}
    >
      <a href="/">
        <img width="180" src="/brands/jcac.png" alt="JCAC" />
      </a>
      <p>404 · Mysuru</p>
      <h1>Page not found</h1>
      <p>Try searching for a course, event or venue.</p>
      <a href="/search">Search JCAC →</a> · <a href="/sitemap">Sitemap</a> ·{" "}
      <a href="/">Home</a>
    </main>
  );
}
