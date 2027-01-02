import { mapEmbedUrl } from "./mapEmbed";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUp,
  ArrowUpRight,
  Facebook,
  Instagram,
  Youtube,
  Mail,
  Phone,
} from "lucide-react";
import { safe, type Item } from "./data";
import { eventLinks, nav } from "./navigation";

import "leaflet/dist/leaflet.css";
import "./footer.css";

const directions = "https://www.google.com/maps/search/?api=1&query=12.3338504,76.6173358";

function MobileMap() {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let active = true;
    let map: import("leaflet").Map | undefined;
    const resize = new ResizeObserver(() => map?.invalidateSize());
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const L = await import("leaflet");
      if (!active) return;
      const centre = L.latLng(12.3338504, 76.6173358);
      map = L.map(element, { scrollWheelZoom: false, dragging: false }).setView(centre, 16);
      map.attributionControl.setPrefix(false);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      L.marker(centre, {
        icon: L.divIcon({ className: "jcac-pin", html: "JCAC", iconSize: [60, 28], iconAnchor: [30, 34] }),
        title: "Open JCAC in Google Maps",
      }).addTo(map).on("click", () => window.location.assign(directions));
      resize.observe(element);
    }, { rootMargin: "400px" });
    observer.observe(element);
    return () => {
      active = false;
      observer.disconnect();
      resize.disconnect();
      map?.remove();
    };
  }, []);
  return (
    <div className="mobile-map">
      <div ref={container} className="mobile-map-view" aria-label="JCAC location" />
      <a className="open-map" href={directions}>Google Maps ↗</a>
    </div>
  );
}

export function Rosette() {
  return (
    <svg
      className="rosette"
      viewBox="-160 -160 320 320"
      fill="none"
      stroke="currentColor"
      strokeWidth=".75"
      aria-hidden="true"
    >
      {[30, 34, 73, 77, 123, 128, 150].map((r) => (
        <circle r={r} key={r} />
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 15 + ")"}>
          <path d="M0 34Q-12 45 0 73Q12 45 0 34ZM0 77C-19 98 -6 110 0 123C6 110 19 98 0 77ZM0 85Q-9 97 0 112Q9 97 0 85ZM0 128Q-8 135 0 150Q8 135 0 128Z" />
          <circle cy="138" r="2" fill="currentColor" />
          <path
            transform="rotate(7.5)"
            d="M0 95L-4 113L0 122L4 113Z M0 129Q-23 141 0 158Q23 141 0 129Z"
          />
        </g>
      ))}
    </svg>
  );
}
export default function Footer({
  contact: c,
  venues,
}: {
  contact: Item;
  venues: Item[];
}) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 700px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const columns: Record<string, Record<string, string>> = compact
    ? {
        "Quick links": {
          Events: "/events",
          "Aaroha Academy": "/academy",
          "Visit us": "/visit/location",
          Contact: "/contact",
        },
      }
    : {
        Discover: {
          ...nav["/about"],
          "Photo Gallery": "/gallery",

          Volunteer: "/volunteer",
          "Contact us": "/contact",
        },
        "What’s on": { Programmes: "/programmes", "Uttarayana Schedule": "/uttarayana", ...eventLinks, "Events by JCAC": "/programmes/collective", Workshops: "/workshops" },
        "Aaroha Academy": {
          "All courses": "/academy",
          Dance: "/academy/dance",
          Music: "/academy/music",
          Faculty: "/academy/faculty",
          "Class schedule": "/academy/schedule",
        },
        "Our spaces": Object.fromEntries(
          venues.map((v) => [v.title, "/spaces/" + v.slug]),
        ),
      };
  const footerMap = (
    <iframe className="footer-map" title="Find JCAC on Google Maps" loading="lazy" src={mapEmbedUrl} />
  );
  const directory = Object.entries(columns).map(([heading, links]) => (
    <div key={heading}>
      <h3>{heading}</h3>
      {Object.entries(links).map(([label, url]) => (
        <Link key={label} to={url}>
          {label}
        </Link>
      ))}
      {heading === "Our spaces" && footerMap}
    </div>
  ));
  const digits = String(c.phone);
  return (
    <footer className="closing">
      <Rosette />
      <div className="closing-head">
        <Link to="/">
          <img
            className="logo"
            src="/brands/jcac-white.png"
            alt="Jagannatha Center for Art & Culture"
          />
        </Link>
        <p>
          A living center for art, culture <em>and community.</em>
        </p>
        <div className="socials">
          {c.instagram && (
            <a href={safe(c.instagram)} aria-label="JCAC on Instagram">
              <Instagram />
            </a>
          )}
          {c.facebook && (
            <a href={safe(c.facebook)} aria-label="JCAC on Facebook">
              <Facebook />
            </a>
          )}
          <a href={safe(c.youtube) || "https://www.youtube.com/@jcacmysuru"} aria-label="JCAC on YouTube">
            <Youtube />
          </a>
        </div>
      </div>
      <div className={compact ? "footer-contact" : "closing-links"}>
        <div className="visit">
          {!compact && <h3>Visit us</h3>}
          <address>{c.body}</address>
          <a
            className="directions"
            href="https://maps.app.goo.gl/TTShJHz87MBRPSdJ9"
          >
            Get directions <ArrowUpRight />
          </a>
          <a href={"tel:+" + digits}>
            <Phone />+{digits.replace(/^(91)(\d{5})(\d{5})$/, "$1 $2 $3")}
          </a>
          <span>
            {compact ? "Daily · 10 am – 6 pm IST" : "Office hours · Daily, 10 AM to 6 PM IST"}
          </span>
          <a href={"mailto:" + c.email}>
            <Mail />
            {c.email}
          </a>
        </div>
        {compact && <MobileMap />}
        {compact ? (
          <div className="footer-directory">
            <div className="footer-grid">{directory}</div>
          </div>
        ) : (
          directory
        )}
      </div>
      {compact ? (
        <div className="closing-base">
          <span>© {new Date().getFullYear()} JCAC Mysuru</span>
          <Link to="/sitemap">Sitemap</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms-and-conditions">Terms</Link>
          <button
            aria-label="Back to top"
            onClick={() => {
              document
                .querySelector<HTMLElement>("header a")
                ?.focus({ preventScroll: true });
              window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }}
          >
            <ArrowUp />
          </button>
        </div>
      ) : (
        <div className="closing-base">
          <span>
            © {new Date().getFullYear()} Jagannatha Centre for Art &amp; Culture
          </span>
          <Link to="/sitemap">Sitemap</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/email-preferences">Email preferences</Link>
          <Link to="/feedback">Feedback</Link>
          <Link to="/faq">Frequently Asked Questions</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
          <button
            onClick={() => {
              document
                .querySelector<HTMLElement>("header a")
                ?.focus({ preventScroll: true });
              window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }}
          >
            Back to top <ArrowUp />
          </button>
        </div>
      )}{" "}
    </footer>
  );
}
