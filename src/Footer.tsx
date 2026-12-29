import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUp,
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
  Phone,
} from "lucide-react";
import { safe, type Item } from "./data";
import { nav } from "./navigation";

import "./footer.css";

function Rosette() {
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
          "Visit us": "/visit",
          Contact: "/contact",
        },
      }
    : {
        Discover: {
          ...nav["/about"],
          Gallery: "/gallery",

          Volunteer: "/volunteer",
          "Contact us": "/contact",
        },
        "What’s on": { ...nav["/whats-on"], Workshops: "/workshops" },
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
  const directory = Object.entries(columns).map(([heading, links]) => (
    <div key={heading}>
      <h3>{heading}</h3>
      {Object.entries(links).map(([label, url]) => (
        <Link key={label} to={url}>
          {label}
        </Link>
      ))}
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
          Art, performance and learning <em>in Mysuru.</em>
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
            {compact ? "10 am – 6 pm IST" : "Contact hours · 10 AM to 6 PM IST"}
          </span>
          <a href={"mailto:" + c.email}>
            <Mail />
            {c.email}
          </a>
        </div>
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
