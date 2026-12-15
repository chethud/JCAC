import fs from "node:fs";
const data = {};
function add(table, slug, title, image, body = "", extra = {}) {
  (data[table] ??= []).push({
    slug,
    title,
    image: image ? "/images/" + image + ".webp" : "",
    body,
    ...extra,
  });
}
add(
  "site_settings",
  "contact",
  "Contact Us",
  34,
  "Kannada Sahitya Parishad Road, Vijayanagar, diagonally opposite Oyster Bay Restaurant, Mysuru, Karnataka 570017",
  {
    phone: "917899033303",
    email: "Info@jcacmysuru.com",
    instagram: "https://www.instagram.com/jcacmysuru/",
    facebook:
      "https://www.facebook.com/p/Jagannatha-Center-For-Art-Culture-61577460962010/",
  },
);
add("announcements", "academy", "Explore classes at Aaroha Academy", null, "", {
  link: "/academy",
});
add(
  "hero_slides",
  "dance",
  "Celebrating Art.\nPreserving Culture.",
  15,
  "Discover a vibrant space for artistic expression, cultural experiences and creative learning in Mysuru.",
);
add(
  "hero_slides",
  "music",
  "An evening\nof music.",
  22,
  "Explore the performances that have filled our auditorium.",
);
add(
  "hero_slides",
  "centre",
  "A home for\nthe arts.",
  34,
  "Step inside Jagannatha Centre for Art & Culture.",
);
add(
  "pages",
  "about",
  "A Home for Art. A Space for Culture.",
  34,
  "Jagannatha Centre for Art & Culture brings artists, students and audiences together in Mysuru. At Aaroha Academy, weekly classes carry musical and dance traditions forward. On stage and in workshops, visitors can experience the arts together.",
);
add(
  "pages",
  "about/founder",
  "Dr. M Jagannath Shenoi",
  4,
  "Managing Partner, Mangalore Ganesh Beedi Works · Chairman, Silent Shores Resorts & Spa\n\n“It is with immense joy and pride that I dedicate the JCAC Jagannatha Centre for Art and Culture to our Mysuru.”\n\nIn his dedication, Dr. Shenoi invites students, artists and audiences to share their work. He describes a centre where teachers help people discover their abilities and performances bring the region’s heritage to a wider community.",
);
add(
  "pages",
  "about/vision-mission",
  "Vision & Mission",
  33,
  "The founder envisions a closer community through the arts. The centre supports this purpose by making space for creative practice, teaching and public performances.",
);
add(
  "pages",
  "privacy-policy",
  "Privacy Policy",
  33,
  "Submitted details are stored in Supabase for authorised administrators to handle your request, registration or newsletter subscription. Contact the centre to request correction, deletion or withdrawal. The map on the contact page connects to Google.",
);
add(
  "pages",
  "terms-and-conditions",
  "Terms & Conditions",
  34,
  "Please confirm fees and availability with JCAC. Enquiries do not reserve a place. External booking providers manage their own terms. Obtain permission before reusing photographs.",
);
const names = [
  "Kathak",
  "Bharatanatyam",
  "Hindustani Vocal",
  "Carnatic Vocal",
  "Sugama Sangeet",
  "Flute",
  "Tabla",
  "Keyboard",
];
names.forEach((title, i) => {
  const category = i < 2 ? "Dance" : "Music",
    faculty = [
      "Vid. Mysore B Nagaraj",
      "Dr. Kripa Phadke",
      "Vid. Nithin Rajaram Shastry",
      "Vid. N R Prashanth",
      "Vid. Sunitha Chandrakumar",
      "Vid. Samrudh K S",
      "Pt. Ramesh Dhannur",
      "",
    ][i],
    slug = title.toLowerCase().replace(" ", "-");
  const schedule = [
    "Saturday, Sunday · 6:30–8:30 am or 4–6 pm",
    "Wednesday, Thursday · 3:30–4:30 pm (homemakers) or 5–6 pm",
    "Monday, Thursday · 5–6 pm",
    "Monday, Thursday · 5–6 pm",
    "Tuesday · 5:30–6:30 pm",
    "Tuesday, Friday · 5–6 pm",
    "Monday, Thursday · 5–6 pm",
    "Sunday · 4–6 pm",
  ][i];
  if (faculty) add("faculty", slug, faculty, null, title);
  add("courses", slug, title, i + 7, "Aaroha Academy · " + category, {
    category,
    faculty: slug,
    age: [8, 6, 8, 8, 8, 6, 8, 5][i],
    fee: i === 4 ? 1750 : 2500,
    conditions: "Conditions apply",
    schedule,
    admission: true,
  });
});
const captions = [
  "Aaroha Kathak class",
  "Ananya Prasad on rowing",
  "Arterra Cafe",
  "Ballet workshop",
  "Bharatanatyam workshop",
  "Children’s theatre workshop",
  "Uttarayana drum jam",
  "Pt. Venkatesh Kumar in concert",
  "Kala Saptami · Carnatic music",
  "Kala Saptami · Kathakali",
  "Piano jam with Frank Herrgott",
  "Pichwai painting workshop",
  "Sanjyotha School of Music",
  "Savirada Sharanavva",
  "Temple of Light · Peter Rich",
  "Vedika Auditorium",
  "METF Annual Festival",
  "Creative learning with Bram Studio",
  "Sculpture at JCAC",
  "JCAC Mysuru",
];
captions.forEach((title, i) =>
  add("gallery_images", "photo-" + i, title, i + 15, "", {
    category:
      "Dance Theatre Architecture Workshops Dance Theatre Festivals Music Music Dance Music Workshops Music Theatre Exhibitions Architecture Festivals Workshops Architecture Architecture".split(
        " ",
      )[i],
    album: "mysuru",
  }),
);
add("gallery_albums", "mysuru", "At JCAC", 15);
add(
  "venues",
  "vedika",
  "Vedika Auditorium",
  30,
  "An indoor stage for music and theatre at the centre.",
);
add(
  "venues",
  "amphitheatre",
  "Amphitheatre",
  23,
  "A stepped outdoor space where audiences gather around the performers.",
);
add(
  "venues",
  "arterra",
  "Arterra Cafe",
  17,
  "A place to meet over coffee between classes and performances.",
);
add(
  "festivals",
  "uttarayana",
  "Uttarayana",
  21,
  "23–27 January 2026 · The programme brought the community together for a drum jam.",
);
add(
  "events",
  "world-music-day",
  "World Music Day Celebration",
  null,
  "21 June 2025 · Auditorium",
  {
    start: "2025-06-21",
    category: "Music",
    venue: "Auditorium",
    registration: "closed",
  },
);
add(
  "events",
  "uttarayana",
  "Uttarayana 2026",
  21,
  "A celebration of the arts in Mysuru.",
  {
    category: "Festivals",
    start: "2026-01-23",
    end: "2026-01-27",
    venue: "JCAC",
    registration: "closed",
  },
);
for (const i of [18, 19, 20, 26, 32])
  add(
    "workshops",
    "workshop-" + i,
    captions[i - 15],
    i,
    "From the JCAC gallery · Past workshop",
    { registration: "closed" },
  );
fs.writeFileSync("src/preview.json", JSON.stringify(data, null, 2));
fs.writeFileSync(
  "supabase/seed.sql",
  Object.entries(data)
    .sort(
      ([a], [b]) =>
        Number(b === "gallery_albums") - Number(a === "gallery_albums"),
    )
    .flatMap(([table, rows]) =>
      rows.map(
        (r, i) =>
          "insert into " +
          table +
          "(slug,data,position,published) values ('" +
          r.slug +
          "','" +
          JSON.stringify(r).replaceAll("'", "''") +
          "'," +
          i +
          ",true) on conflict(slug) do nothing;",
      ),
    )
    .join("\n"),
);
