import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import "./discover.css";


const interests = [
  ["Dance", "Classical movement", "/academy/dance", 24],
  ["Music", "Voice & instruments", "/academy/music", 22],
  ["Theatre", "On stage", "/gallery?category=Theatre", 28],
  ["Art Exhibitions", "In the gallery", "/gallery?category=Exhibitions", 29],
  ["Workshops", "Learn by doing", "/workshops", 26],
] as const;

const last = interests.length - 1;

export default function Discover() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = section.current!;
    const header = document.querySelector("header.mast");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      const step = root.offsetHeight / interests.length;
      const y = parseFloat(getComputedStyle(root).scrollMarginTop) - root.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(last, y / step));
      const index = Math.round(progress);
      // Hold each photo briefly before sliding the next one into view.
      const fraction = Math.min(1, Math.max(0, (progress % 1 - .16) / .68));
      const offset = reduced.matches ? index : Math.floor(progress) + fraction;
      track.current!.style.transform = "translate3d(" + (-100 * offset) + "%,0,0)";
      setActive(index);
    }
    function refresh() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(() => {
      root.style.setProperty("--mast-height", (header?.clientHeight ?? 0) + "px");
      refresh();
    });
    if (header) resize.observe(header);
    resize.observe(root);
    window.addEventListener("scroll", refresh, { passive: true });
    reduced.addEventListener("change", refresh);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", refresh);
      reduced.removeEventListener("change", refresh);
    };
  }, []);

  function go(i: number) {
    if (i < 0 || i > last) return;
    const root = section.current!;
    const top = root.getBoundingClientRect().top + window.scrollY -
      parseFloat(getComputedStyle(root).scrollMarginTop);
    window.scrollTo({
      top: top + i * root.offsetHeight / interests.length,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section id="discover" ref={section} aria-labelledby="discover-title">
      <div className="discover-window"
        onTouchStart={e => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          const delta = touch.current - e.changedTouches[0].clientX;
          if (Math.abs(delta) > 55) go(active + Math.sign(delta));
        }}
        onKeyDown={e => {
          if (e.key === "ArrowLeft") go(active - 1);
          if (e.key === "ArrowRight") go(active + 1);
        }}>
        <h2 id="discover-title"><span>Discover</span> JCAC</h2>
        <div className="discover-track" ref={track}>
          {interests.map(([name, caption, url, image], i) => (
            <Link key={name} to={url} inert={active !== i}>
              <img src={'/images/'+image+'.webp'} alt="" loading="lazy" />
              <div><h3>{name}</h3>{caption} <ArrowUpRight size={18}/></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
