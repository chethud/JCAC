import { useEffect, useState } from "react";
import { Instagram } from "lucide-react";
import type { Item } from "./data";
import "./arterra.css";

const menuUrl =
  "https://www.speque.com/ContactLessDining/Menu/Restaurant/618682708";
const instagramUrl = "https://www.instagram.com/arterramysuru/";

const interiorSlides = [
  {
    src: "/venues/arterra-cafe-seating.webp",
    alt: "Indoor seating beside tall garden windows at Arterra Café",
  },
  {
    src: "/venues/arterra-cafe-interior.webp",
    alt: "Coffee bar, wooden shelving, and sunlit tables at Arterra Café",
  },
  {
    src: "/venues/arterra-lounge.webp",
    alt: "Green leather lounge seating beside the painted forest mural at Arterra Café",
  },
];

const courtyardSlides = [
  {
    src: "/venues/pond-beside-arterra-cafe.webp",
    alt: "Arterra Café brick courtyard illuminated beside the pond at dusk",
  },
  {
    src: "/venues/arterra-courtyard-seats.webp",
    alt: "Outdoor café tables beneath the brick columns and steps at JCAC",
  },
  {
    src: "/venues/arterra-awning.webp",
    alt: "Exposed brick entrance and olive awning at Arterra Café",
  },
  {
    src: "/venues/arterra-aerial.webp",
    alt: "Elevated view across the courtyard pond and Arterra Café seating",
  },
];

const arrivalSlides = [
  {
    src: "/venues/arterra-sign.webp",
    alt: "Carved stone Arterra sign in Kannada and English at the JCAC entrance",
  },
  {
    src: "/venues/arterra-facade.webp",
    alt: "Arrival facade with the Arterra stone wall and red-brick JCAC architecture",
  },
  {
    src: "/venues/arterra-cafe-entrance.webp",
    alt: "Brick arcade walkway leading into Arterra Café",
  },
];

function SlideFrame({
  slides,
  label,
}: {
  slides: { src: string; alt: string }[];
  label: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(
      () => setIndex((prev) => (prev + 1) % slides.length),
      5000,
    );
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <div
      className="arterra-media"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="arterra-track"
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {slides.map((slide, i) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
      {slides.length > 1 && (
        <div
          className="arterra-dots"
          role="tablist"
          aria-label={label + " slides"}
        >
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show slide ${i + 1} of ${slides.length}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ArterraPage({ item, photos = [] }: { item?: Item; photos?: Item[] }) {
  const extras = photos.filter(photo => !interiorSlides.some(s => s.src === photo.image))
    .map(photo => ({ src: photo.image, alt: photo.title }));
  const arrival = (slide: { src: string }) => /arterra-(135134|135257)\./.test(slide.src);
  const courtyard = (slide: { src: string }) => slide.src.includes("arterra-135331.");
  const body =
    item?.body ||
    "Situated within Jagannatha Centre for Art & Culture, Arterra Café offers a welcoming space where good food, coffee and conversation come together. With a menu rooted in continental cuisine, the café brings together considered flavours and a relaxed dining experience. Whether stopping by for a cup of coffee, enjoying a meal or spending time with friends, Arterra offers a setting to pause, connect and savour the moment. An extension of JCAC's vibrant cultural environment, it is a place where food and community find common ground.";

  return (
    <div className="arterra-page">
      <div className="arterra-hero">
        <img
          src="/venues/pond-beside-arterra-cafe.webp"
          alt=""
          className="arterra-hero-bg"
          aria-hidden="true"
        />
        <div className="arterra-hero-inner">
          <h1 className="arterra-sr-only">Arterra Café</h1>
          <img
            src="/brands/arterra-white.png"
            alt="Arterra Café — Coffee, Culture, Community"
            className="arterra-hero-logo"
          />
          <p>
            Where art meets everyday life, conversations turn into connections and a café becomes a community.
          </p>
        </div>
      </div>

      <div className="arterra-cards">
        <article className="arterra-card">
          <div className="arterra-copy">
            <span className="arterra-rule" aria-hidden="true" />
            <p className="arterra-eyebrow">
              Café <span>|</span> Continental <span>|</span> Lounge
            </p>
            <h2>A Space to Connect, Converse and Belong.</h2>
            {body.split("\n\n").map((paragraph: string, i: number) => <p key={i}>{paragraph}</p>)}
            <div className="arterra-actions">
              <a
                className="arterra-btn"
                href={menuUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>View café menu ↗</span>
              </a>
            </div>
          </div>
          <SlideFrame slides={interiorSlides.concat(extras.filter(s => !arrival(s) && !courtyard(s)))} label="Arterra Café interior" />
        </article>

        <article className="arterra-card is-reversed">
          <SlideFrame
            slides={courtyardSlides.concat(extras.filter(courtyard))}
            label="Arterra Café courtyard and outdoor seating"
          />
          <div className="arterra-copy">
            <span className="arterra-rule" aria-hidden="true" />
            <p className="arterra-eyebrow">
              Brick Courtyard <span>|</span> Open-Air Seating
            </p>
            <h2>Spaces to Pause</h2>
            <p>
              Sit indoors beside the lush garden window and lounge mural, or
              step out beneath JCAC’s exposed brick columns and lit courtyard
              pond between performances and gallery visits.
            </p>
            <div className="arterra-actions">
              <a
                className="arterra-btn"
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <Instagram size={15} aria-hidden="true" /> Follow
                  @arterramysuru ↗
                </span>
              </a>
            </div>
          </div>
        </article>

        <article className="arterra-card">
          <div className="arterra-copy">
            <span className="arterra-rule" aria-hidden="true" />
            <p className="arterra-eyebrow">
              JCAC Mysuru <span>|</span> Coffee • Culture • Community
            </p>
            <h2>Visit &amp; Digital Menu</h2>
            <p>Open daily from 10 AM to 10 PM IST.</p>
            <p>
              Scan the QR code to browse the menu from your table, open the
              digital menu directly, or follow <strong>@arterramysuru</strong>{" "}
              for café updates.
            </p>
            <div className="arterra-qr-row">
              <img
                src="/brands/arterra-menu.png"
                width="112"
                height="112"
                alt="Scan to open the Arterra Café menu"
              />
              <div className="arterra-actions">
                <a
                  className="arterra-btn"
                  href={menuUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Open menu ↗</span>
                </a>
                <a
                  className="arterra-btn"
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>
                    <Instagram size={15} aria-hidden="true" /> @arterramysuru ↗
                  </span>
                </a>
              </div>
            </div>
          </div>
          <SlideFrame
            slides={arrivalSlides.concat(extras.filter(arrival))}
            label="Arterra Café entrance and signage"
          />
        </article>
      </div>
    </div>
  );
}
