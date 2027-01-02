import sessions from "./uttarayana.json";
import { sessionTime } from "./Schedule";

const courses = [
  { id: "utt-2027-2-171", subject: "Bharatanatyam", eligibility: "Ages 18 and above with at least eight years of training.", extra: "a Thillana recording", contact: "Dr. Kripa Phadke", phones: ["94487 70741", "78295 10204"] },
  { id: "utt-2027-2-201", subject: "Thumri-Abhinaya Paksh of Kathak", eligibility: "Ages 16 and above with at least three years of training in any Indian classical dance form.", extra: "a copy of the music", contact: "Guru Mysore B Nagaraj", phones: ["93412 88391"] }
];

export function DanceWorkshops({rows = sessions}: {rows?: typeof sessions}) {
  return <section className="nritya">
    <h2>Nritya Rasagrahana</h2>
    <p>Uttarayana 2027 · Lecture demonstrations and workshops at JCAC, Mysuru</p>
    {courses.map(c => {
      const r = rows.find(row => row.slug === c.id);
      if (!r) return null;
      return <article key={c.id}>
        <a href={r.image} target="_blank" rel="noreferrer"><img src={r.image} alt={r.title + " poster"} /></a>
        <div>
          <h3>{c.subject}</h3>
          <strong>{r.body}</strong>
          <p>23–25 January 2027 · {sessionTime(r)} IST daily</p>
          <p>{c.eligibility} The ₹5,000 fee covers all three days and includes {c.extra}. Attend all three days to receive a certificate.</p>
          <p>For enquiries, contact {c.contact} {c.phones.map(n=><a key={n} href={"tel:+91"+n.replace(/ /g,"")}>+91 {n}</a>)}</p>
          {/^https:\/\//.test(r.ticket) && <a className="btn" href={r.ticket} target="_blank" rel="noreferrer">Register for {r.title.split(" · ").pop()} ↗</a>}
          <a href={r.image?.replace(".jpg","-details.jpg")} target="_blank" rel="noreferrer">View details poster ↗</a>
        </div>
      </article>
    })}
    <p>To register, have your name, guru’s name, age, years of experience, email address and phone number ready.</p>
  </section>
}

