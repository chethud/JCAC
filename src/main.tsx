import { PublicBoundary } from "./PublicBoundary";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, useLocation } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { load } from "./data";
import Site from "./Site";
import { OpeningPopup } from "./OpeningPopup";
import "./style.css";
function Public() {
  const url = useLocation();
  const { data, isError } = useQuery({
    queryKey: ["catalog"],
    queryFn: load,
    staleTime: 60000,
    refetchInterval: 120000,
    retry: 1,
  });
  if (url.pathname.replace(/\/$/, "") === "/programmes/events-festivals")
    return (
      <Navigate replace to={"/programmes/collective" + url.search + url.hash} />
    );
  if (
    url.pathname.replace(/\/$/, "") === "/venue-hire" ||
    url.pathname.replace(/\/$/, "") === "/venue-hire/studios"
  )
    return <Navigate replace to={"/spaces" + url.search + url.hash} />;
  if (url.pathname.replace(/\/$/, "") === "/whats-on")
    return <Navigate replace to={"/programmes" + url.search + url.hash} />;
  if (url.pathname.replace(/\/$/, "") === "/visit")
    return <Navigate replace to={"/contact" + url.search + url.hash} />;
  if (url.pathname.replace(/\/$/, "") === "/spaces/amphitheatre")
    return (
      <Navigate replace to={"/venue-hire/amphitheatre" + url.search + url.hash} />
    );
  if (isError || (data && !data.site_settings?.length))
    return (
      <section>
        <h1>Something went wrong</h1>
        <p>We couldn’t load JCAC’s pages.</p>
        <a href="/offline">Visitor details</a>{" "}
        <button onClick={() => location.reload()}>Retry</button>
      </section>
    );
  return data ? (
    <>
      <OpeningPopup rows={data.popups || []} />
      <Site
        key={url.key}
        data={data}
        path={url.pathname.replace(/\/$/, "") || "/"}
      />
    </>
  ) : (
    <section className="animate-pulse">Loading JCAC…</section>
  );
}
const client = new QueryClient();
async function start() {
  if (location.pathname.replace(/\/$/, "") === "/design-preview") {
    const { default: DesignPreview } = await import("./DesignPreview");
    document.title = "JCAC · Art and Culture in Mysuru";
    createRoot(document.getElementById("root")!).render(<DesignPreview />);
    return;
  }
  if (
    document.getElementById("root")?.firstChild &&
    !location.pathname.startsWith("/admin")
  )
    await client.prefetchQuery({
      queryKey: ["catalog"],
      queryFn: load,
      retry: false,
    });
  document.head
    .querySelectorAll(
      "meta[name=description],meta[property],link[rel=canonical],title",
    )
    .forEach((el) => el.remove());
  createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <PublicBoundary>
          <Public />
        </PublicBoundary>
      </BrowserRouter>
    </QueryClientProvider>,
  );
}
void start();
import "./editorial.css";
import "./navigation.css";
import "./schedule.css";

import "./mobile.css";
import "./theme.css";

if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("/sw.js")
    .catch(() => console.warn("Offline visitor details unavailable"));
