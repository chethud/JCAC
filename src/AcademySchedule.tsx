import rules from "./academyRules.json";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  BookOpen,
  ChevronDown,
  Clock3,
  Heart,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { href, type Catalog, type Item } from "./data";
const days = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(
  " ",
);
export function AdmissionNotes() {
  return (
    <details className="aaroha-notes">
      <summary>
        <BookOpen aria-hidden="true" />
        General rules, fees and registration
        <ChevronDown aria-hidden="true" />
      </summary>
      <p>
        Beginner, intermediate and advanced levels are available. Only Kathak
        and Bharatanatyam offer a choice of batches.
      </p>
      {rules.map((rule, index) => (
        <details key={rule.title} open={index === 0}>
          <summary>{rule.title}<span aria-hidden="true" /></summary>
          <ul>
            {rule.points.map(point => <li key={point}><bdi>{point}</bdi></li>)}
          </ul>
        </details>
      ))}
    </details>
  );
}
const groups = ["Dance", "Vocal", "Instrumental"];
function group(r: Item) {
  return r.category === "Dance"
    ? "Dance"
    : ["flute", "tabla", "keyboard"].includes(r.slug)
      ? "Instrumental"
      : "Vocal";
}
export default function AcademySchedule({ data }: { data: Catalog }) {
  const [day, pick] = useState(""),
    [category, select] = useState(""),
    [query, search] = useState(""),
    [only, limit] = useState(false),
    [saved, set] = useState<string[]>([]),
    [age, choose] = useState("");
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("aaroha-saved") || "[]");
      if (Array.isArray(ids)) set(ids);
    } catch {
      /* Storage may be disabled. */
    }
  }, []);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    set(next);
    try {
      localStorage.setItem("aaroha-saved", JSON.stringify(next));
    } catch {
      /* Keep selections in memory. */
    }
  }
  const teacher = (r: Item) =>
    data.faculty
      .filter((f) => f.slug === r.faculty || f.body === r.title)
      .map((f) => f.title)
      .join(" · ");
  const courses = data.courses.filter(
    (r) =>
      (!day || r.schedule.includes(day)) &&
      (!category || group(r) === category) &&
      (!only || saved.includes(r.slug)) &&
      (!age || +age >= r.age) &&
      [r.title, teacher(r)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function reset() {
    pick("");
    select("");
    search("");
    limit(false);
    choose("");
  }
  return (
    <>
      <div className="utt-head academy-head">
        <img src="/brands/aaroha.png" alt="Aaroha Academy" />
        <h1>
          Weekly <em>Class Schedule</em>
        </h1>
      </div>
      <div className="utt academy-plan">
        <AdmissionNotes />
        <div className="utt-arts">
          {groups.map((g, i) => (
            <button
              key={g}
              aria-pressed={category === g}
              onClick={() => select(category === g ? "" : g)}
            >
              <img src={"/images/" + [15, 23, 21][i] + "-sm.webp"} alt="" />
              <b>{g}</b>
              <span>
                {data.courses.filter((r) => group(r) === g).length} courses
              </span>
            </button>
          ))}
        </div>
        <div className="utt-days" role="group" aria-label="Weekday">
          {["", ...days].map((d) => (
            <button
              key={d}
              aria-label={d || "All days"}
              aria-pressed={day === d}
              onClick={() => pick(d)}
            >
              {d.slice(0, 3) || "All"}
            </button>
          ))}
          <button aria-pressed={only} onClick={() => limit(!only)}>
            <Heart />
            Saved ({saved.length})
          </button>
        </div>
        <div className="utt-layout">
          <div className="utt-filters">
            <div className="utt-caption">
              <SlidersHorizontal />
              Filter by<button onClick={reset}>Reset</button>
            </div>
            <label className="utt-search">
              <Search />
              <input
                type="search"
                placeholder="Course or teacher"
                aria-label="Course or teacher"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <label className="utt-search age">
              Student age
              <input
                type="number"
                aria-label="Student age"
                placeholder="Any"
                min="0"
                value={age}
                onChange={(e) => choose(e.target.value)}
              />
            </label>
            <Link className="academy-all" to="/academy">
              All classes <ArrowUpRight />
            </Link>
          </div>
          <div>
            <div className="utt-result" aria-live="polite">
              {courses.length} {courses.length === 1 ? "course" : "courses"} ·{" "}
              {day || "All days"} · Times in IST
            </div>
            {!courses.length && (
              <p>
                {only && !saved.length
                  ? "Tap a heart to save a class."
                  : "No classes match these filters."}{" "}
                <button onClick={reset}>Show all classes →</button>
              </p>
            )}
            <div className="utt-grid">
              {courses.map((r) => {
                const [week, time] = r.schedule.split("·");
                return (
                  <article key={r.slug}>
                    <div className="utt-image">
                      <Link
                        to={href("courses", r)}
                        aria-label={"Open " + r.title}
                      >
                        <img src={r.image} alt="" />
                      </Link>
                      <b>Ages {r.age}+</b>
                      <span>{group(r)}</span>
                      <button
                        aria-label={"Save " + r.title}
                        aria-pressed={saved.includes(r.slug)}
                        onClick={() => toggle(r.slug)}
                      >
                        <Heart
                          fill={
                            saved.includes(r.slug) ? "currentColor" : "none"
                          }
                        />
                      </button>
                    </div>
                    <div className="utt-info">
                      <h2>
                        <Link to={href("courses", r)}>{r.title}</Link>
                      </h2>
                      {teacher(r) && <p>{teacher(r)}</p>}
                      {time && (
                        <div>
                          <CalendarDays />
                          {week}
                        </div>
                      )}
                      <div>
                        <Clock3 />
                        <span>
                          {(time || week)
                            .split(/ [|\/] /)
                            .map((slot: string) => (
                              <span style={{ display: "block" }} key={slot}>
                                {slot}
                              </span>
                            ))}
                        </span>
                      </div>
                      <div className="utt-foot">
                        <strong>
                          ₹{Number(r.fee).toLocaleString("en-IN")}/month ·{" "}
                          {r.conditions}
                        </strong>
                        <Link to={href("courses", r)}>
                          Explore course <ArrowUpRight />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
