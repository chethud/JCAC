export const rooms = [
  "Chittara",
  "Tandava",
  "Lasya",
  "Ambaka",
  "Vedika",
  "Avasa",
  "Nakshathra",
  "Angala",
  "Navaranga",
  "Vistaara",
  "Avarana",
  "Kalyani",
];
export const eventLinks = {
  Calendar: "/events/calendar",
  "Past Events & Archives": "/events/past",
};
const multipurpose = ["Chittara", "Tandava", "Lasya", "Ambaka", "Navaranga", "Vistaara", "Avarana"];

export const hireRooms: Record<string, string[]> = {
  "/venue-hire/halls": multipurpose,
  "/venue-hire/exhibitions": ["Chittara"],
  "/venue-hire/amphitheatre": ["Angala", "Nakshathra", "Kalyani"],
  "/venue-hire/residence": ["Avasa"],
};
export const hireLinks = {
  Auditorium: "/venue-hire/auditorium",
  "Multipurpose Halls": "/venue-hire/halls",
  "Gallery Space": "/venue-hire/exhibitions",
  "Amphitheatre": "/venue-hire/amphitheatre",
  "Residence": "/venue-hire/residence",
  "Venue Enquiry": "/venue-hire/enquiry",
};
export const nav: Record<string, Record<string, string>> = {
  "/": { Home: "/" },
  "/about": {
    "About Us": "/about",
    "Founder’s Message": "/about/founder",
    "Vision, Mission and Philosophy": "/about/vision-mission",
    Curators: "/about/curators",
    "Our Team": "/about/team",
    "Partners & Collaborators": "/about/partners",
  },
  "/programmes": {
    Programmes: "/programmes",
    "Events by JCAC": "/programmes/collective",
    "Events by Others": "/events/guest",
    Festivals: "/festivals",
    ...eventLinks,
    Exhibitions: "/programmes/exhibitions",
    Workshops: "/workshops",
    "Artist Residencies": "/programmes/residencies",
  },
  "/academy": {
    Education: "/academy",
    Music: "/academy/music",
    Dance: "/academy/dance",
    Theatre: "/academy/theatre",
    "Visual Arts": "/academy/visual-arts",
  },
  "/spaces": {
    "Our Facilities": "/spaces",
    ...hireLinks,
    ...Object.fromEntries(rooms.map((n) => [n, "/spaces/" + n.toLowerCase()])),
  },
  "/gallery": {
    "Photo Gallery": "/gallery",
    "All Photos": "/gallery/photos",
    "Video Gallery": "/gallery/videos",
  },
  "/support": {
    "Support JCAC": "/support",
    "Become a Supporter": "/support/supporter",
    "Partnerships & Sponsorships": "/support/sponsorships",
    "Collaborate With Us": "/support/collaborate",
    Volunteer: "/volunteer",
  },
  "/spaces/arterra": { "Arterra Café": "/spaces/arterra" },
  "/contact": {
    "Contact Us": "/contact",
    "Venue map": "/visit/map",
    "Location & Directions": "/visit/location",
    "Opening Hours": "/visit/hours",
    Facilities: "/visit/facilities",
    Feedback: "/feedback",
    "Visitor Information": "/visit/information",
  },
};
export const routes: Record<string, string> = {
  "/spaces/vedica": "Vedika",
  ...Object.fromEntries(
    Object.values(nav).flatMap((group) =>
      Object.entries(group).map(([label, path]) => [path, label]),
    ),
  ),
  "/events": "All Events",
  "/events/current": "All Events",
  "/gallery/art": "Art Collections",
  "/gallery/highlights": "Events & Highlights",
  "/academy/short-courses": "Workshops & Short Courses",
  "/faq": "Frequently Asked Questions",
  "/kala-saptami": "Kala Saptami Schedule",
};
export function owner(path: string) {
  return (
    Object.keys(nav).find((k) => Object.values(nav[k]).includes(path)) ||
    (
      {
        events: "/programmes",
        festivals: "/programmes",
        workshops: "/programmes",
        "kala-saptami": "/programmes",
      } as Record<string, string>
    )[path.split("/")[1]] ||
    "/" + path.split("/")[1]
  );
}
