import { Link } from "react-router-dom";
import { useState } from "react";
import { nav, rooms, routes } from "./navigation";
import { day, type Item } from "./data";

const spaces: Record<string, string> = {
  Navaranga: "Multipurpose hall",
  Tandava: "Multipurpose hall",
  Lasya: "Multipurpose hall",
  Vistaara: "Multipurpose hall",
  Avarana: "Multipurpose hall",
  Chittara: "Gallery",
  Ambaka: "Gallery",
  Angala: "Open-air amphitheatre",
  Nakshathra: "Open-air amphitheatre",
  Kalyani: "Open-air amphitheatre",
  Vedica: "Auditorium",
  Avasa: "Artist lounge",
};
const copy: Record<string, string> = {
  "/about/curators":
    "For curatorial enquiries, exhibition proposals or questions about a particular programme, contact JCAC with the artist’s name and the title of the work or event.",
  "/programmes/collective":
    "Interested in JCAC Collective? Tell the team about your artistic practice and ask about upcoming gatherings and opportunities to participate.",
  "/visit/facilities":
    "Stage a performance in the auditorium, organise a talk or workshop in a multipurpose hall, exhibit art in Chittara or Ambaka, or host an outdoor programme in an amphitheatre. Avasa offers artists a place to meet between sessions. Visitors can take a break at Arterra Café.",
  "/academy":
    "Aaroha welcomes learners of all ages. Regular classes in music and dance, talks and hands-on workshops give students time to practise, ask questions and learn directly from artists.",
  "/spaces":
    "JCAC has 12 venues across Mysuru’s Vijayanagar campus. Explore five multipurpose halls, two galleries, three open-air amphitheatres, the auditorium and Avasa, our artist lounge.",
  "/about/partners":
    "Strong cultural institutions are built through collaboration. JCAC works with educational institutions, cultural organisations, foundations, corporate partners and individual patrons who share a commitment to strengthening India's cultural landscape. These partnerships enable programmes to reach wider audiences, support artists, encourage learning and ensure that cultural experiences remain accessible to diverse communities.",
  "/programmes":
    "Join Kala Saptami on Wednesdays or visit Uttarayana in January. Throughout the year, JCAC hosts exhibitions, performances, film screenings and talks for families, students, artists and arts enthusiasts.",
  "/programmes/exhibitions":
    "Explore installations and displays from the gallery. For viewing dates or a proposal to exhibit, contact the centre with the artist’s name and medium.",
  "/programmes/residencies":
    "Interested in developing a project in Mysuru? Introduce your practice, share a portfolio link and suggest dates. Ask the team about residency availability, workspace and accommodation before making travel plans.",
  "/academy/theatre":
    "Explore children’s theatre through the workshop archive. Ask about age groups, language and dates for the next session.",
  "/academy/visual-arts":
    "Explore painting and studio workshops. Contact the team to check age groups, materials and whether you need to bring your own supplies.",
  "/academy/short-courses":
    "Browse previous workshops and ask about the next short course in your preferred discipline. Include your experience level and available dates.",
  "/whats-on":
    "Find performances and activities by date, or revisit a past programme.",
  "/venue-hire":
    "Planning a performance, exhibition or class? Choose the kind of space you need or send your brief to JCAC for a recommendation.",
  "/venue-hire/auditorium":
    "For a staged performance or talk, include your audience size, rehearsal hours, sound and lighting needs. Check the seating plan and technical arrangements with the team.",
  "/venue-hire/halls":
    "For a talk, gathering or group session, describe your preferred seating arrangement, presentation equipment and time for setup.",
  "/venue-hire/exhibitions":
    "Share the number and dimensions of works, display method and installation dates. Check hanging arrangements, lighting and visitor access before booking.",
  "/venue-hire/studios":
    "For a practical session, specify group size, floor or table requirements, materials and cleanup time. Ask about storage for multi-day workshops.",
  "/support":
    "Your support helps artists present their work, keeps cultural traditions alive and opens up programmes to more communities in and around Mysuru.",
  "/support/supporter":
    "Tell us which part of JCAC you would like to support, from arts education to public performances. Contact the team to confirm contribution options and acknowledgement details.",
  "/support/sponsorships":
    "Partner with JCAC to support vibrant cultural programmes, education, and community engagement. Each partnership model is tailored to align with your values and vision.",
  "/support/collaborate":
    "Propose a performance, exhibition or learning experience. Include a short concept, intended audience, portfolio link and preferred dates.",
  "/visit":
    "Plan your route to Vijayanagar and confirm the timing of your programme before travelling.",
  "/visit/hours":
    "Contact JCAC from 10 AM to 6 PM IST. Check the event listing or weekly class schedule for your session time. For a general visit, call ahead to confirm opening hours on your chosen date.",
  "/visit/information":
    "Check your event listing for admission details and arrive with your booking confirmation if required. Call before your visit for guidance on step-free access, parking or seating. Please ask before taking photographs.",
};
function chat(c: Item, msg: string) {
  return "https://wa.me/" + c.phone + "?text=" + encodeURIComponent(msg);
}
export function Directory({
  path,
  contact: c,
}: {
  path: string;
  contact: Item;
}) {
  const group = nav[path],
    name = routes[path],
    space = path.startsWith("/spaces/"),
    hire = path.startsWith("/venue-hire/");
  return (
    <>
      {path === "/academy" && (
        <img className="programme-mark" src="/brands/aaroha.png" alt="Aaroha" />
      )}
      {path === "/programmes" && (
        <Link className="more" to="/festivals">
          Explore Kala Saptami and Uttarayana →
        </Link>
      )}
      {space && <h2>{spaces[name]}</h2>}
      {path === "/spaces/tandava" && (
        <img
          className="space-art"
          src="/brands/tandava.png"
          alt="Sculpture of a dancer"
        />
      )}
      {path === "/spaces/avasa" && (
        <p>
          Avasa gives visiting artists a place to rest between performances,
          meet fellow practitioners and exchange ideas.
        </p>
      )}
      {copy[path] && <p className="intro-copy">{copy[path]}</p>}
      {space && (
        <p className="intro-copy">
          Planning a visit to {name}? Contact JCAC for a walkthrough, directions
          within the centre and details of the layout, seating and access. For a
          booking, include your date and group size.
        </p>
      )}
      {path === "/about/partners" && (
        <Link className="more" to="/support/sponsorships">
          Ways to partner →
        </Link>
      )}
      {path === "/support/sponsorships" && (
        <>
          <h2>Ways to partner</h2>
          <ul className="partner-types">
            {[
              "Programme Sponsorship",
              "Patronage & Philanthropy",
              "CSR Collaboration",
              "Institutional Partnerships",
            ].map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </>
      )}
      {group ? (
        <div className="directory-links">
          {Object.entries(group)
            .slice(1)
            .map(([label, url]) => (
              <Link key={url} to={url}>
                <span>
                  {label}
                  {path === "/spaces" && (
                    <small className="space-type">{spaces[label]}</small>
                  )}
                </span>{" "}
                <span>↗</span>
              </Link>
            ))}
        </div>
      ) : (
        <div className="actions">
          {(hire || space) && (
            <Link
              className="btn"
              to={"/venue-hire/enquiry?space=" + encodeURIComponent(name)}
            >
              Enquire about {name}
            </Link>
          )}
          {!hire && (
            <a
              className="btn"
              href={chat(
                c,
                "Hello JCAC, I would like more information about " + name + ".",
              )}
            >
              Ask JCAC on WhatsApp ↗
            </a>
          )}
          {path === "/visit/hours" && (
            <>
              <Link to="/events/calendar">Calendar →</Link>
              <Link to="/academy/schedule">Class schedule →</Link>
            </>
          )}
          {path === "/about/partners" && (
            <Link to="/support/collaborate">Collaborate with us →</Link>
          )}
          {space ? (
            <Link to="/visit/location">Directions →</Link>
          ) : (
            <a href={"tel:+" + c.phone}>Call +{c.phone}</a>
          )}
        </div>
      )}
    </>
  );
}
export function Enquiry({
  contact,
  venues,
}: {
  contact: Item;
  venues: Item[];
}) {
  const choices = [
    ...new Set([
      "Help me choose",
      ...rooms,
      ...venues.map((v) => v.title),
      ...Object.keys(nav["/venue-hire"]).slice(1, -1),
    ]),
  ];
  const preset =
    typeof window === "undefined"
      ? ""
      : new URLSearchParams(window.location.search).get("space") || "";
  const [draft, set] = useState("");
  return (
    <form
      className="hire-form"
      onChange={() => set("")}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        set(
          "Hello JCAC, please confirm availability and charges.\n" +
            Array.from(f.entries())
              .map(([k, v]) => k + ": " + v)
              .join("\n"),
        );
      }}
    >
      <p>
        Prepare your enquiry, then review and send it in WhatsApp. JCAC will
        need to confirm the booking.
      </p>
      <label>
        Your name
        <input name="Name" required maxLength={80} />
      </label>
      <label>
        Space
        <select name="Venue" defaultValue={preset}>
          {choices.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        Preferred date
        <input name="Date" type="date" min={day()} required />
      </label>
      <label>
        Expected attendance
        <input name="Guests" type="number" required min="1" />
      </label>
      <label>
        Programme, timings and setup
        <textarea required name="Details" maxLength={600} />
      </label>
      {draft ? (
        <>
          <p style={{ whiteSpace: "pre-wrap" }}>{draft}</p>
          <a className="btn" href={chat(contact, draft)}>
            Continue to WhatsApp ↗
          </a>
        </>
      ) : (
        <button className="btn">Review enquiry →</button>
      )}
    </form>
  );
}
export function FAQ() {
  return (
    <>
      {[
        [
          "How do I find a performance?",
          "Choose a date on the calendar and open the event for timings and admission details.",
          "/events/calendar",
        ],
        [
          "How can I join a class?",
          "Choose a course and use its WhatsApp link to check admissions and fees.",
          "/academy",
        ],
        [
          "Can I hire a space?",
          "Share your dates, attendance and setup needs. Wait for confirmation from JCAC before announcing your event.",
          "/venue-hire/enquiry",
        ],
        [
          "When can I visit?",
          "Check your programme time or call ahead for a general visit.",
          "/visit/hours",
        ],
        [
          "Who can help with accessibility?",
          "Contact the centre before travelling to check the route and seating for your specific space.",
          "/contact",
        ],
        [
          "How can I volunteer?",
          "Tell the team which activities interest you and when you are available.",
          "/volunteer",
        ],
      ].map(([q, a, url]) => (
        <details className="question" key={url}>
          <summary>{q}</summary>
          <p>{a}</p>
          <Link to={url}>{routes[url]} →</Link>
        </details>
      ))}
    </>
  );
}
