import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { type Item, href } from "./data";
export function Program({ rows }: { rows: Item[] }) {
  const [selected, select] = useState("");
  const current = rows.find((r) => r.slug === selected) || rows[0];
  if (!current) return null;
  return (
    <section className="program">
      <div>
        <small>Aaroha Academy</small>
        <h2>
          Every artistic journey
          <br />
          <em>begins here.</em>
        </h2>
        <div className="study" key={current.slug}>
          <img loading="lazy" src={current.image} alt={current.title} />
          <div>
            <h3>{current.title}</h3>
            {current.schedule}
            <br />
            Ages {current.age}+ · ₹{current.fee} per month
            <Link to={href("courses", current)}>Explore course ↗</Link>
          </div>
        </div>
      </div>
      <div className="subjects">
        {rows.map((r, i) => (
          <button
            key={r.slug}
            aria-pressed={current === r}
            onMouseEnter={() => select(r.slug)}
            onFocus={() => select(r.slug)}
            onClick={() => select(r.slug)}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {r.title}
            <ArrowUpRight />
          </button>
        ))}
        <div className="actions">
          <Link to="/academy">All classes →</Link>
          <Link to="/academy/schedule">Weekly schedule →</Link>
        </div>
      </div>
    </section>
  );
}
export function WorkshopRail({ rows }: { rows: Item[] }) {
  const ref = useRef<HTMLDivElement>(null);
  function move(dir: number) {
    const rail = ref.current;
    if (!rail) return;
    const step = rail.children[0].getBoundingClientRect().width + 24;
    const max = rail.scrollWidth - rail.clientWidth;
    rail.scrollTo({
      left:
        dir > 0 && rail.scrollLeft >= max - 2
          ? 0
          : dir < 0 && rail.scrollLeft < 2
            ? max
            : rail.scrollLeft + step * dir,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  if (!rows.length) return null;
  return (
    <section className="workshops">
      <div>
        <Link className="more" to="/workshops">
          Experiences ↗
        </Link>
        <h2>In the workshop</h2>
        {rows.length > 1 && (
          <div className="actions">
            <button aria-label="Previous workshop" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next workshop" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      <div ref={ref} className="rail">
        {rows.map((r) => (
          <Link key={r.slug} to={href("workshops", r)}>
            <figure>
              <img loading="lazy" alt="" src={r.image} />
            </figure>
            <h3>{r.title} ↗</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
