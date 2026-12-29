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
        <img
          className="programme-mark"
          src="/brands/aaroha-white.png"
          alt="Aaroha Academy"
        />
        <h2>
          Every artistic journey
          <br />
          <em>begins here.</em>
        </h2>
        <div className="study" key={current.slug}>
          <img loading="lazy" src={current.image} alt={current.title} />
          <div>
            <h3>{current.title}</h3>
            <span className="study-times">
              {current.schedule
                .split(/( · | \| )/)
                .map((part: string, i: number) => (
                  <span key={i}>{part}</span>
                ))}
            </span>
            <br />
            Ages {current.age}+ · ₹{current.fee} per month
            <Link to={href("courses", current)}>Explore course ↗</Link>
          </div>
        </div>
      </div>
      <div className="subjects">
        {rows.map((r, i) => (
          <div className="subject-row" key={r.slug}>
            <button
              aria-pressed={current === r}
              onMouseEnter={() => select(r.slug)}
              onFocus={() => select(r.slug)}
              onClick={() => select(r.slug)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {r.title}
            </button>
            <Link
              className="subject-link"
              aria-label={"Explore " + r.title}
              to={href("courses", r)}
              onFocus={() => select(r.slug)}
              onMouseEnter={() => select(r.slug)}
            >
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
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
  const [index, select] = useState(0);
  const touch = useRef<[number, number] | null>(null);
  if (!rows.length) return null;
  const active = index % rows.length,
    current = rows[active];
  const step = (dir: number) =>
    select((active + dir + rows.length) % rows.length);
  return (
    <section className="workshops" aria-labelledby="studio-heading">
      <div className="studio-top">
        <div>
          <small>Experiences</small>
          <h2 id="studio-heading">
            In the <em>workshop</em>
          </h2>
        </div>
        <Link to="/workshops">
          All workshops <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="studio-layout">
        <div
          className="studio-image"
          onTouchStart={(e) => {
            const t = e.touches[0];
            touch.current = [t.clientX, t.clientY];
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const t = e.changedTouches[0],
              dx = t.clientX - touch.current[0],
              dy = t.clientY - touch.current[1];
            touch.current = null;
            if (Math.abs(dx) > Math.max(55, Math.abs(dy)))
              step(dx < 0 ? 1 : -1);
          }}
        >
          <Link to={href("workshops", current)} aria-live="polite">
            <img
              key={current.slug}
              src={current.image}
              alt={current.alt || ""}
              loading="lazy"
            />
            <div>
              <h3>{current.title}</h3>
              <span>
                Explore workshop <ArrowUpRight size={17} />
              </span>
            </div>
          </Link>
          {rows.length > 1 && (
            <div className="studio-arrows">
              <button aria-label="Previous workshop" onClick={() => step(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Next workshop" onClick={() => step(1)}>
                <ArrowRight />
              </button>
            </div>
          )}
        </div>
        <div className="studio-index">
          {rows.map((r, j) => (
            <button
              key={r.slug}
              aria-pressed={j === active}
              onClick={() => select(j)}
            >
              <img
                alt=""
                loading="lazy"
                src={
                  /^\/images\/\d+\.webp$/.test(r.image)
                    ? r.image.replace(".webp", "-sm.webp")
                    : r.image
                }
              />
              <span>{r.title.replace(/ workshop$/i, "")}</span>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
