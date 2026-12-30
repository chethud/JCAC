import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, Play, X } from "lucide-react";
import { filmUrl } from "./film";
import "./designPreview.css";

const scenes = [
  ["Angala", "Open-air amphitheatre", "venues/angala-at-dusk", "/spaces/angala", "Steps lit by lamps beneath a tree at dusk", "Explore the space"],
  ["Vedika", "Auditorium", "venues/auditorium-stage", "/spaces/vedika", "Curved seating facing the auditorium stage", "Explore the space"],
  ["Aaroha", "Academy of music and dance", "gallery/dance-1", "/academy", "A classical dancer in performance", "Discover classes"],
  ["Arterra", "Café", "images/17", "/spaces/arterra", "Sunlit tables at Arterra Café", "Visit the café"],
] as const;
const links = [
  ["About JCAC", "/about"], ["Programmes", "/programmes"], ["Education", "/academy"],
  ["Our facilities", "/spaces"], ["Photo gallery", "/gallery/photos"], ["Plan your visit", "/visit/location"]
];
const clock = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });

export default function DesignPreview() {
  const [index, select] = useState(0);
  const [time, setTime] = useState(() => clock.format(new Date()));
  const film = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const start = useRef(0);
  const [name, label, , url, , action] = scenes[index];
  function move(step: number) {
    select(i => (i + step + scenes.length) % scenes.length);
  }
  useEffect(() => {
    const tick = window.setInterval(() => setTime(clock.format(new Date())), 15000);
    function navigate(e: KeyboardEvent) {
      if (film.current?.open || menu.current?.open || e.altKey || e.metaKey) return;
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }
    window.addEventListener("keydown", navigate);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("keydown", navigate);
    };
  }, []);

  return <div className="journey">
    <meta name="robots" content="noindex,nofollow" />
    <div className="journey-scene"
      onTouchStart={e => { start.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        const delta = start.current - e.changedTouches[0].clientX;
        if (Math.abs(delta) > 55) move(Math.sign(delta));
      }}>
      {scenes.map(([title,,photo,,alt], i) =>
        <img key={title} src={'/'+photo+'.webp'} alt={alt} aria-hidden={i !== index} />
      )}
    </div>
    <div className="journey-top">
      <img src="/brands/jcac-white.png" alt="Jagannatha Centre for Art and Culture" />
      <div className="journey-time">Mysuru <span>·</span> {time}</div>
      <button onClick={() => {film.current?.showModal(); video.current?.play().catch(()=>{});}}>
        <Play size={14} fill="currentColor"/> Watch film
      </button>
      <button onClick={() => menu.current?.showModal()} aria-label="Open menu">Menu <Menu size={22}/></button>
    </div>
    <div className="journey-bottom">
      <div aria-live="polite" aria-atomic="true">
        <div key={name} className="journey-copy">
          <div>{label}</div>
          <h1>{name}</h1>
          <a href={url}>{action} <ArrowUpRight size={18}/></a>
        </div>
      </div>
      <div className="journey-controls" role="group" aria-label="Explore JCAC">
        <button aria-label="Previous scene" onClick={()=>move(-1)}><ArrowLeft/></button>
        <span>0{index+1}</span>
        <div className="journey-track">{scenes.map(([title],i)=>
          <button key={title} aria-label={title} aria-pressed={i===index} onClick={()=>select(i)}/>
        )}</div>
        <span>0{scenes.length}</span>
        <button aria-label="Next scene" onClick={()=>move(1)}><ArrowRight/></button>
      </div>
    </div>
    <dialog ref={menu} aria-label="Menu" className="journey-menu" onClick={e=>{if(e.target===menu.current)menu.current.close()}}>
      <div>
        <button onClick={()=>menu.current?.close()}>Close <X/></button>
        {links.map(([text,href])=><a key={href} href={href}>{text}<ArrowUpRight/></a>)}
      </div>
    </dialog>
    <dialog ref={film} aria-label="JCAC film" className="journey-film" onClose={()=>video.current?.pause()}>
      <button onClick={()=>film.current?.close()}>Close <X/></button>
      <video ref={video} playsInline controls preload="none" src={filmUrl}/>
    </dialog>
  </div>
}
