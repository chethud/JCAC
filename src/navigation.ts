export const rooms = [
  "Chittara",
  "Tandava",
  "Lasya",
  "Ambaka",
  "Vedica",
  "Avasa",
  "Nakshathra",
  "Angala",
  "Navaranga",
  "Vistaara",
  "Avarana",
  "Kalyani",
];
export const nav: Record<string, Record<string, string>> = {
  "/": { Home: "/" },
  "/about": {
    "About Us": "/about",
    "Founder’s Message": "/about/founder",
    "Vision & Mission": "/about/vision-mission",
    Curators: "/about/curators",
    "Our Team": "/about/team",
    "Partners & Collaborators": "/about/partners",
  },
  "/programmes": {
    Programmes: "/programmes",
    "JCAC Collective": "/programmes/collective",
    "Events & Festivals": "/programmes/events-festivals",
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
    "Workshops & Short Courses": "/academy/short-courses",
  },
  "/whats-on": {
    "What’s On": "/whats-on",
    "Uttarayana Schedule": "/uttarayana",
    "JCAC Events": "/programmes/events-festivals",
    "Guest Events": "/events/guest",
    "Upcoming Events": "/events",
    "Current Events": "/events/current",
    Calendar: "/events/calendar",
    "Past Events & Archives": "/events/past",
  },
  "/spaces": {
    "Our Spaces": "/spaces",
    ...Object.fromEntries(rooms.map((n) => [n, "/spaces/" + n.toLowerCase()])),
  },
  "/venue-hire": {
    "Venue Hire": "/venue-hire",
    Auditorium: "/venue-hire/auditorium",
    "Multipurpose Halls": "/venue-hire/halls",
    "Exhibition Spaces": "/venue-hire/exhibitions",
    "Workshops & Studios": "/venue-hire/studios",
    "Venue Enquiry": "/venue-hire/enquiry",
  },
  "/gallery": {
    Gallery: "/gallery",
    "Art Collections": "/gallery/art",
    "Photo Gallery": "/gallery/photos",
    "Video Gallery": "/gallery/videos",
    "Events & Highlights": "/gallery/highlights",
  },
  "/support": {
    "Support JCAC": "/support",
    "Become a Supporter": "/support/supporter",
    "Partnerships & Sponsorships": "/support/sponsorships",
    "Collaborate With Us": "/support/collaborate",
    Volunteer: "/volunteer",
  },
  "/visit": {
    "Visit Us": "/visit",
    "Venue map": "/visit/map",
    "Location & Directions": "/visit/location",
    "Opening Hours": "/visit/hours",
    "Arterra Café": "/spaces/arterra",
    Facilities: "/visit/facilities",
    Feedback: "/feedback",
    "Visitor Information": "/visit/information",
  },
  "/contact": { Contact: "/contact" },
};
export const routes: Record<string, string> = {
  ...Object.fromEntries(
    Object.values(nav).flatMap((group) =>
      Object.entries(group).map(([label, path]) => [path, label]),
    ),
  ),
  "/faq": "Frequently Asked Questions",
};
export function owner(path: string) {
  return (
    Object.keys(nav).find((k) => Object.values(nav[k]).includes(path)) ||
    (
      {
        events: "/whats-on",
        festivals: "/programmes",
        workshops: "/programmes",
      } as Record<string, string>
    )[path.split("/")[1]] ||
    "/" + path.split("/")[1]
  );
}
