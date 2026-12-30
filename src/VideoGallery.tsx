import { useState } from "react";
import { Play } from "lucide-react";
import { youtubeId } from "../lib/studio";
import type { Item } from "./data";
import "./videoGallery.css";

export default function VideoGallery({ rows }: { rows: Item[] }) {
  const byKind = (kind: string) =>
    rows
      .filter((r) => r.kind === kind)
      .map((r) => ({ id: youtubeId(r.link), title: r.title, slug: r.slug }));
  const channel = { videos: byKind("videos"), shorts: byKind("shorts") };
  const [playing, play] = useState("");
  const [limits, setLimits] = useState({ videos: 3, shorts: 4 });
  return (
    <div className="youtube-gallery">
      {(["videos", "shorts"] as const).map((kind) => (
        <div key={kind} className={kind}>
          <div className="yt-heading">
            <h2>{kind === "videos" ? "YouTube Videos" : "Shorts"}</h2>
            <a
              href={"https://www.youtube.com/@jcacmysuru/" + kind}
              target="_blank"
              rel="noopener noreferrer"
            >
              View all on YouTube ↗
            </a>
          </div>
          <div className="yt-grid">
            {channel[kind].slice(0, limits[kind]).map(({ id, title, slug }) => (
              <div key={slug}>
                {playing === id ? (
                  <iframe
                    title={title}
                    src={
                      "https://www.youtube-nocookie.com/embed/" +
                      id +
                      "?autoplay=1&playsinline=1&rel=0"
                    }
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <button aria-label={"Play " + title} onClick={() => play(id)}>
                    <img
                      loading="lazy"
                      alt=""
                      src={"https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"}
                    />
                    <Play fill="currentColor" />
                  </button>
                )}
                <a
                  href={
                    "https://www.youtube.com/" +
                    (kind === "videos" ? "watch?v=" : "shorts/") +
                    id
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {title} ↗
                </a>
              </div>
            ))}
          </div>
          {limits[kind] < channel[kind].length && (
            <button
              className="btn"
              onClick={() => setLimits({ ...limits, [kind]: limits[kind] * 2 })}
            >
              More {kind}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
