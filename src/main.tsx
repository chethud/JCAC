import { createRoot } from "react-dom/client";
import { BrowserRouter, useLocation } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { load } from "./data";
import Site from "./Site";
import "./style.css";
const Admin = lazy(() => import("./Admin"));
function Public() {
  const url = useLocation();
  const { data, isError } = useQuery({
    queryKey: ["catalog"],
    queryFn: load,
    staleTime: 60000,
    refetchInterval: 120000,
    retry: 1,
  });
  if (isError || (data && !data.site_settings?.length))
    return (
      <section>
        Content unavailable.{" "}
        <button onClick={() => location.reload()}>Retry</button>
      </section>
    );
  return data ? (
    <Site
      key={url.key}
      data={data}
      path={url.pathname.replace(/\/$/, "") || "/"}
    />
  ) : (
    <section className="animate-pulse">Loading JCAC…</section>
  );
}
function Root() {
  return useLocation().pathname.startsWith("/admin") ? (
    <Suspense fallback="Loading…">
      <Admin />
    </Suspense>
  ) : (
    <Public />
  );
}
const client = new QueryClient();
async function start() {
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
        <Root />
      </BrowserRouter>
    </QueryClientProvider>,
  );
}
void start();
import "./editorial.css";
import "./navigation.css";
