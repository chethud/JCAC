import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Map, Download } from "lucide-react";
const floors = [
  [
    "Ground floor",
    "Main entrance, Kalyani, foyer, Tandava, Lasya and Chittara",
    "0",
  ],
  ["First floor", "Ambaka, Vistaara and Avarana", "1"],
  [
    "Second floor",
    "Vedika auditorium, Avasa, administrative office and lounge",
    "2",
  ],
  ["Third floor", "Nakshatra", "3"],
  ["Lower ground", "Angala, Arterra Café, facility office and parking", "-1"],
];
export function MapLink({ venue = "" }: { venue?: string }) {
  const id: Record<string, string> = {
    Vedika: "2",
    Angala: "-1",
    Nakshatra: "3",
    Vistara: "1",
    Aavarana: "1",
    Vistaara: "1",
    Avarana: "1",
    "Arterra Café": "-1",
  };
  const floor = floors.find((f) => f[2] === id[venue]);
  return (
    <Link
      className="map-link"
      to={"/visit/map" + (floor ? "?floor=" + floor[2] : "")}
    >
      <Map size={18} />
      {floor ? floor[0] + " · View map" : "Venue map"} →
    </Link>
  );
}
export function VenueMap() {
  const [params, set] = useSearchParams();
  const [zoom, toggle] = useState(false);
  const [name, rooms, id] =
    floors.find((f) => f[2] === params.get("floor")) || floors[0];
  return (
    <div className="map-guide">
      <div className="floor-tabs" role="group" aria-label="Choose a floor">
        {floors.map(([label, , key]) => (
          <button
            key={key}
            aria-pressed={key === id}
            onClick={() => {
              toggle(false);
              set({ floor: key }, { replace: true });
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h2>{name}</h2>
        <p>{rooms}</p>
      </div>
      <div className="floor-actions">
        <button onClick={() => toggle(!zoom)} aria-pressed={zoom}>
          {zoom ? "Fit to screen" : "Zoom in"}
        </button>
        <a href="/maps/jcac.pdf" download>
          <Download size={17} /> Download full map (PDF)
        </a>
      </div>
      <div
        className="floor-plan"
        tabIndex={0}
        key={id + zoom}
        role="region"
        aria-label={name + " plan"}
      >
        <img
          className={zoom ? "magnified" : ""}
          src={"/maps/floor-" + id + ".png"}
          alt={name + " floor plan showing " + rooms}
        />
      </div>
      <p>On the map, 7 marks the restrooms and 8 marks the lifts.</p>
      <div className="actions">
        <Link className="btn" to="/visit/location">
          Get directions →
        </Link>
        <Link to="/visit/facilities">Facilities →</Link>
        <Link to="/uttarayana">Uttarayana schedule →</Link>
      </div>
    </div>
  );
}
