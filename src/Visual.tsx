import { filmUrl } from "./film";
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import embla from "embla-carousel-react";
import {
  ArrowRight,
  ArrowLeft,
  House,
  Menu,
  Search,
  X,
  MapPin,
  Instagram,
  Facebook,
} from "lucide-react";
import { safe, type Item, type Catalog } from "./data";
import { hireRooms, hireLinks, nav, owner } from "./navigation";
import { ChevronDown } from "lucide-react";
function revealHome() {
  document.querySelector<HTMLDialogElement>("#film-intro[open]")?.close();
}

export const logo = (
  <Link to="/">
    <img
      className="logo"
      alt="Jagannatha Centre for Art & Culture"
      src="/brands/jcac.png"
    />
  </Link>
);
export function Header({ data, path }: { data: Catalog; path: string }) {
  const [open, toggle] = useState(false),
    [i, set] = useState(0);
  const [expanded, expand] = useState("");
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    function close(e: Event) {
      if (!bar.current?.contains(e.target as Node)) {
        expand("");
        toggle(false);
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, []);
  const a = data.announcements,
    c = data.site_settings[0],
    notice = a[i % a.length];
  useEffect(() => {
    const t = setInterval(() => set((n) => n + 1), 6500);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      <div className="bar">
        <Link to="/contact">
          <MapPin /> Mysuru, Karnataka
        </Link>
        {notice && (
          <a href={safe(notice.link) || "/events"}>{notice.title} ↗</a>
        )}
        <span>
          <a aria-label="Instagram" href={safe(c.instagram)}>
            <Instagram />
          </a>
          <a aria-label="Facebook" href={safe(c.facebook)}>
            <Facebook />
          </a>
        </span>
      </div>
      <header
        className="mast"
        ref={bar}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          if (expanded) {
            bar.current
              ?.querySelector<HTMLButtonElement>(
                'button[aria-controls="links-' + expanded.slice(1) + '"]',
              )
              ?.focus();
            expand("");
          } else {
            toggle(false);
            bar.current
              ?.querySelector<HTMLButtonElement>(".menu-switch")
              ?.focus();
          }
        }}
      >
        {logo}
        <Link
          className="home-shortcut"
          to="/"
          aria-label="Home"
          aria-current={path === "/" ? "page" : undefined}
          onClick={() => {
            toggle(false);
            expand("");
            window.scrollTo(0, 0);
          }}
        >
          <House size={20} aria-hidden="true" />
        </Link>
        <Link id="search" aria-label="Search" to="/search">
          <Search size={20} />
        </Link>
        <button
          className="menu-switch"
          aria-label="Menu"
          aria-controls="main-menu"
          aria-expanded={open}
          onClick={() => {
            toggle(!open);
            expand("");
          }}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="main-menu"
          aria-label="Main navigation"
          className={open ? "open" : ""}
        >
          {Object.entries(nav).map(([url, items]) => {
            const [[label], ...children] = Object.entries(items),
              links = url === "/spaces" ? Object.entries(hireLinks) : children,
              id = "links-" + url.slice(1),
              active = expanded === url;
            return (
              <div
                key={url}
                className={owner(path) === url ? "selected" : ""}
                onPointerEnter={(e) => {
                  if (
                    e.pointerType === "mouse" &&
                    matchMedia("(min-width:1191px)").matches
                  )
                    expand(links.length ? url : "");
                }}
                onPointerLeave={(e) => {
                  if (
                    e.pointerType === "mouse" &&
                    matchMedia("(min-width:1191px)").matches &&
                    !e.currentTarget.contains(document.activeElement)
                  )
                    expand("");
                }}
                onBlur={(e) => {
                  if (
                    active &&
                    matchMedia("(min-width:1191px)").matches &&
                    !e.currentTarget.contains(e.relatedTarget)
                  )
                    expand("");
                }}
              >
                <Link to={url} aria-current={path === url ? "page" : undefined}>
                  {url === "/spaces/arterra" ? "Café" : label}
                </Link>
                {links.length > 0 && (
                  <>
                    <button
                      aria-label={label + " submenu"}
                      aria-controls={id}
                      aria-expanded={active}
                      onClick={(e) =>
                        expand(
                          active &&
                            !(
                              e.detail &&
                              matchMedia("(min-width:1191px)").matches
                            )
                            ? ""
                            : url,
                        )
                      }
                    >
                      <ChevronDown size={13} />
                    </button>
                    <div id={id} className="subnav" hidden={!active}>
                      {links.filter(([, to]) => url !== "/programmes" || to !== "/workshops").map(([text, to]) => url === "/spaces" && to !== "/venue-hire/enquiry" ? (
                        <div className="facility-choice" key={to}>
                          <Link to={to} aria-current={path === to ? "page" : undefined}>
                            {text}<ChevronDown size={14} />
                          </Link>
                          <div className="facility-rooms">
                            {(hireRooms[to] ?? ["Vedica"]).map(room => (
                              <Link key={room} to={"/spaces/" + room.toLowerCase()}>{room}</Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <Link
                          key={to}
                          to={to}
                          aria-current={path === to ? "page" : undefined}
                        >
                          {text}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </nav>
      </header>
    </>
  );
}
export function Hero({ slides }: { slides: Item[] }) {
  const [ref, api] = embla({
    loop: true,
    duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 32,
  });
  const [i, set] = useState(0);
  const [outside, setOutside] = useState(false);
  const [focus, setFocus] = useState(false);
  const [reduced, reduce] = useState(false);
  const stopped = outside || focus || reduced;
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const video = film.current;
    if (!video) return revealHome();
    if (stopped) video.pause();
    else video.play().catch((error) => {
      if (error.name !== "AbortError") {
        setPlaying(false);
        revealHome();
      }
    });
  }, [stopped]);
  useEffect(() => {
    if (!api || stopped || slides.length < 2) return;
    const timer = window.setTimeout(() => api.scrollNext(), 5000);
    return () => window.clearTimeout(timer);
  }, [api, stopped, slides.length, i]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => reduce(media.matches);
    update();
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) =>
      setOutside(!entry.isIntersecting),
    );
    if (api) observer.observe(api.rootNode());
    const select = () => set(api?.selectedScrollSnap() || 0);
    api?.on("select", select);
    return () => {
      api?.off("select", select);
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, [api]);
  useEffect(() => {
    if (!api || reduced || slides.length < 2) return;
    const images = api.slideNodes().map((node) => node.querySelector("img"));
    function depth() {
      if (!api) return;
      const progress = api.scrollProgress();
      api.scrollSnapList().forEach((snap, index) => {
        const delta = progress - snap;
        const relative = (delta - Math.round(delta)) * slides.length;
        images[index]?.style.setProperty(
          "--drift",
          String(Math.max(-1, Math.min(1, relative)) * 36) + "%",
        );
      });
    }
    depth();
    api.on("scroll", depth).on("reInit", depth);
    return () => {
      api.off("scroll", depth).off("reInit", depth);
      images.forEach((img) => img?.style.removeProperty("--drift"));
    };
  }, [api, reduced, slides.length]);
  return (
    <div
      className="hero"
      data-film={playing}
      data-still={stopped}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const el = e.currentTarget,
          box = el.getBoundingClientRect();
        el.style.setProperty(
          "--pan-x",
          ((e.clientX - box.left) / box.width - 0.5) * -24 + "px",
        );
        el.style.setProperty(
          "--pan-y",
          ((e.clientY - box.top) / box.height - 0.5) * -16 + "px",
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--pan-x");
        e.currentTarget.style.removeProperty("--pan-y");
      }}
      ref={ref}
      onFocus={(e) => setFocus(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
    >
      <div className="flex">
        {slides.map((r, j) => (
          <article key={r.slug} inert={i !== j}>
            <img
              loading={j ? "lazy" : "eager"}
              fetchPriority={j ? "low" : "high"}
              alt=""
              srcSet={
                /^\/images\/\d+\.webp$/.test(r.image)
                  ? r.image.replace(".webp", "-sm.webp") +
                    " 720w, " +
                    r.image +
                    " 1920w"
                  : undefined
              }
              sizes="(max-width: 760px) 100vw, 100vw"
              src={r.image}
            />
            <div>
              <small>Where tradition meets creativity</small>
              <h1 className={r.slug === "centre" ? "centre-tag" : undefined}>
                {r.title.split("\n").map((line, k) => (
                  <span key={k}>
                    {line.split(" ").map((word, n) => (
                      <i
                        key={n}
                        style={{
                          animationDelay: 0.08 + k * 0.18 + n * 0.075 + "s",
                        }}
                      >
                        {word}{" "}
                      </i>
                    ))}
                  </span>
                ))}
              </h1>
              <p>{r.body}</p>
              <div className="actions">
                <Link className="btn" to="/events">
                  Explore Events <ArrowRight />
                </Link>
                <Link to="/about">Discover JCAC ↗</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      {filmUrl && !reduced && (
        <video
          className="hero-film"
          ref={film}
          src={filmUrl}
          muted
          playsInline
          onLoadedMetadata={(e) => {
            e.currentTarget.currentTime = 5;
          }}
          onEnded={(e) => {
            const video = e.currentTarget;
            video.currentTime = 5;
            if (!stopped) video.play().catch(() => setPlaying(false));
          }}
          aria-hidden="true"
          onPlaying={() => { setPlaying(true); requestAnimationFrame(revealHome); }}
          onError={() => { setPlaying(false); revealHome(); }}
        />
      )}
      {slides.length > 1 && (
        <>
          <div className="controls">
            <button
              aria-label="Previous slide"
              onClick={() => api?.scrollPrev()}
            >
              <ArrowLeft />
            </button>
            {slides.map((r, j) => (
              <button
                key={r.slug}
                aria-label={"Slide " + (j + 1)}
                aria-current={i === j}
                onClick={() => api?.scrollTo(j)}
              />
            ))}
            <button aria-label="Next slide" onClick={() => api?.scrollNext()}>
              <ArrowRight />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
export function Gallery({
  photos,
  journal = false,
  singleVenue = false,
}: {
  photos: Item[];
  journal?: boolean;
  singleVenue?: boolean;
}) {
  const [page, turn] = useState(0);
  const touch = useRef<number | null>(null);
  const [cat, set] = useState(
      singleVenue
        ? ""
        : new URLSearchParams(location.search).get("category") || "",
    ),
    [i, show] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const list = photos.filter((r) => !cat || r.category === cat),
    r = list[i];
  const pages = Math.ceil(list.length / 5);
  const current = Math.min(page, Math.max(0, pages - 1));
  const start = journal ? current * 5 : 0;
  const visible = journal ? list.slice(start, start + 5) : list;
  function flip(step: number) {
    if (pages > 1) turn((current + step + pages) % pages);
  }
  function move(n: number) {
    show((i + n + list.length) % list.length);
  }
  return (
    <>
      {!singleVenue && (
        <div className="actions">
          {[...new Set(["", ...photos.map((r) => r.category).filter(Boolean)])].map((c) => (
            <button
              key={c}
              aria-pressed={cat === c}
              onClick={() => {
                set(c);
                turn(0);
                show(0);
              }}
            >
              {c || "All"}
            </button>
          ))}
        </div>
      )}
      <div
        className={journal ? "exhibit count-" + visible.length : "photos"}
        key={cat + current}
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (journal && touch.current !== null) {
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 65) flip(dx < 0 ? 1 : -1);
          }
          touch.current = null;
        }}
      >
        {visible.map((r, j) => (
          <button
            key={r.slug}
            onClick={() => {
              show(start + j);
              modal.current?.showModal();
            }}
          >
            <img
              loading="lazy"
              srcSet={
                /^\/images\/\d+\.webp$/.test(r.image)
                  ? r.image.replace(".webp", "-sm.webp") +
                    " 720w, " +
                    r.image +
                    " 1920w"
                  : undefined
              }
              sizes="(max-width: 760px) 100vw, 100vw"
              src={r.image.startsWith("/gallery/") ? r.image.replace(".webp", "-sm.webp") : r.image}
              alt={r.alt || r.title}
            />
            <span aria-hidden="true">
              {journal && <small>{r.category}</small>}
              {r.title} ↗
            </span>
          </button>
        ))}
      </div>
      {journal && pages > 1 && (
        <div className="journal-nav">
          <span aria-live="polite">
            {start + 1} – {start + visible.length} of {list.length} photographs
          </span>
          <div className="journal-track">
            <i
              style={{
                width: 100 / pages + "%",
                transform: "translateX(" + current * 100 + "%)",
              }}
            />
          </div>
          <button aria-label="Previous photographs" onClick={() => flip(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="More photographs" onClick={() => flip(1)}>
            <ArrowRight />
          </button>
        </div>
      )}
      <dialog
        className="photo-view"
        aria-label="Photo gallery"
        ref={modal}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        {r && (
          <>
            <img
              srcSet={
                /^\/images\/\d+\.webp$/.test(r.image)
                  ? r.image.replace(".webp", "-sm.webp") +
                    " 720w, " +
                    r.image +
                    " 1920w"
                  : undefined
              }
              sizes="(max-width: 760px) 100vw, 100vw"
              src={r.image}
              alt={r.alt || r.title}
            />
            <div className="actions">
              <button aria-label="Previous photo" onClick={() => move(-1)}>
                ←
              </button>
              <span aria-live="polite">{r.title}</span>
              <button aria-label="Next photo" onClick={() => move(1)}>
                →
              </button>
              <button onClick={() => modal.current?.close()}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
