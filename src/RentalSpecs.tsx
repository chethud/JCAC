type Rental = {
  floor: string;
  area?: number;
  seats?: number;
  performance?: boolean;
};

// JCAC rental sheet, gid=0. Angala's 630 uses the area column's sq ft unit.
// Both performance spaces list approximate seating, not an audience limit.
const auditorium = { floor: "Second floor", seats: 358 };
const rentals: Record<string, Rental> = {
  "/spaces/tandava": { floor: "Ground floor", area: 1775, seats: 180 },
  "/spaces/avarana": { floor: "First floor", area: 1365, seats: 120 },
  "/spaces/lasya": { floor: "Ground floor", area: 2048, seats: 170 },
  "/spaces/vistaara": { floor: "First floor", area: 1365, seats: 100 },
  "/spaces/chittara": { floor: "Ground floor", area: 4030 },
  "/spaces/ambaka": { floor: "First floor", area: 4030 },
  "/spaces/nakshathra": {
    floor: "Third floor",
    area: 840,
    seats: 180,
    performance: true,
  },
  "/spaces/angala": {
    floor: "Lower ground floor",
    area: 630,
    seats: 180,
    performance: true,
  },
  "/spaces/navaranga": { floor: "Lower ground floor", area: 3500 },
  "/spaces/vedica": auditorium,
  "/spaces/vedika": auditorium,
  "/venue-hire/auditorium": auditorium,
};

export function RentalSpecs({
  path,
  compact = false,
}: {
  path: string;
  compact?: boolean;
}) {
  const venue = rentals[path];
  if (!venue) return null;
  const { floor, area, seats, performance } = venue;
  const size = area && area.toLocaleString("en-IN") + " sq ft";
  const capacity = seats && (performance ? "About " : "") + seats + " seats";
  if (compact)
    return (
      <span className="rental-summary">
        {[floor, performance ? size + " performance area" : size, capacity]
          .filter(Boolean)
          .join(" · ")}
      </span>
    );
  return (
    <dl className="rental-specs" aria-label="Venue details">
      <div>
        <dt>Location</dt>
        <dd>{floor}</dd>
      </div>
      {area && (
        <div>
          <dt>{performance ? "Performance area" : "Floor area"}</dt>
          <dd>{size}</dd>
        </div>
      )}
      {seats && (
        <div>
          <dt>Seating</dt>
          <dd>{capacity}</dd>
        </div>
      )}
    </dl>
  );
}
