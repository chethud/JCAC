import rooms from "../src/roomPhotos.json";
const supporters = [
  { name: "MGBW Group", file: "3.png" },
  { name: "Silent Shores Resort & Spa", file: "9.png" },
  { name: "J&G Group", file: "jg-group.webp" },
  { name: "Brigade", file: "0.png" },
  { name: "Karnataka Tourism", file: "1.png" },
  { name: "Star of Mysore", file: "10.png" },
  { name: "Skål International Mysuru", file: "2.png" },
  { name: "Schevaran", file: "4.png" },
  { name: "Karnataka Pipe Centre", file: "5.png" },
  { name: "ATME College of Engineering", file: "6.png" },
  { name: "Mothi Ceramics", file: "7.png" },
  { name: "Red FM 93.5", file: "8.png" },
  { name: "Gravity One Vanaja", file: "11.png" },
  { name: "SkillTech", file: "12.png" },
  { name: "SPVGMC Trust", file: "8thcrossganesha.png" },
  { name: "Safe Wheels", file: "safewheelsindia.webp" },
  { name: "Bharatha Yoga Shala", file: "bharatha.png" },
  { name: "Sankalp", file: "sankalp.svg" },
  { name: "Kimberly Coorg", file: "kimberly-coorg.png" },
  { name: "Hotel RRR Mysore", file: "hotel-rrr.webp" },
  {
    name: "Orange Infra Developers and Promoters",
    file: "orange-infra.webp",
  },
];

const acknowledgements = [
  ["", "MGBW Group"],
  ["", "Silent Shores Resort and Spa"],
  ["", "J&G Group"],
  ["Himamshu", "SPVGMC Trust"],
  ["Smt. Veena Dongre & Sri. Balachandra Dongre", ""],
  ["Sri. Arun Kumar", "Skill Tech and ATME College of Engineering"],
  ["Sri. B S Prashanth", "Safe Wheels"],
  ["Sri. Bharath Shetty", "Bharatha Yoga Shala"],
  ["Sri. Dhananjay", "Gravity One Vanaja"],
  ["Sri. Sam Cheriyan", "Schevaran"],
  ["Sri. Sunil Mulchand Shah", "Karnataka Pipe Centre"],
  ["Sri. Vikram Muttanna", "Star Of Mysore"],
  ["Jagadish Babu", "Sankalp Constructions"],
  ["M R Jaishankar", "Brigade Groups"],
  ["Dr. Veena Hemanth and Dr. Hemanth Kumar", "Amogh Medicals"],
  ["", "Kimberly Coorg"],
  ["", "Hotel RRR Mysore"],
  ["", "Orange Infra Developers and Promoters"],
  ["M K Somashekar & M K Gururaj", "Chamundeshwari Trust"],
];

import photos from "../src/galleryPhotos.json";
import venues from "../src/venuePhotos.json";
import channel from "../src/youtube.json";

// Upgrade older catalogues once, including those with custom uploads.
export function withMedia(data) {
  // Import new batches once so editors can still remove photos afterwards.
  const saved = data.room_images?.filter(photo =>
    !(photo.room === "lasya" && photo.image === "/venues/hall-panorama.webp")
  );
  const importedThrough = data.roomPhotoBatch ?? 0;
  const additions = Object.entries(rooms).flatMap(([room, items]) =>
    items.filter(({ batch }) => !saved || batch > importedThrough)
      .map(({ slug, title }) => ({
        slug: room + "-" + slug,
        room,
        title,
        image: "/venues/" + slug + ".webp",
      })),
  );
  data = {
    ...data,
    popups: data.popups ?? [],
    supporter_logos:
      data.supporter_logos ??
      supporters.map(({ name, file }) => ({
        slug: "logo-" + file,
        title: name,
        image: "/supporters/" + file,
      })),
    patrons:
      data.patrons ??
      acknowledgements.map(([person, company], i) => ({
        slug: "patron-" + i,
        title: person || company,
        person,
        company,
      })),
    roomPhotoBatch: Math.max(importedThrough, 20261230),
    room_images: saved ? saved.concat(additions.filter(photo =>
      !saved.some(item => item.slug === photo.slug || item.image === photo.image)
    )) : additions,
  };
  if (data.videos != null) return data;
  const imported = (photo) => ({
    ...photo,
    album: "",
    slug: "library-" + photo.slug,
    category: photo.category === "Campus" ? "Architecture" : photo.category,
  });
  return {
    ...data,
    gallery_images: [
      ...photos.map(imported),
      ...data.gallery_images,
      ...venues.map(imported),
    ],
    videos: ["videos", "shorts"].flatMap((kind) =>
      channel[kind].map(({ id, title }) => ({
        slug: kind + "-" + id,
        kind,
        title,
        link: "https://youtu.be/" + id,
      })),
    ),
  };
}
