import { it, expect } from "vitest";
import { blank, check, fields, update, youtubeId } from "../lib/studio";
import seed from "../src/preview.json";
import utt from "../src/uttarayana.json";
import { withMedia } from "../lib/media";
const data = () => structuredClone(withMedia({ ...seed, uttarayana: utt }));
it("keeps migrated photos and video deletions stable on reload", () => {
  const d = data();
  const count = d.gallery_images.length;
  expect(count).toBeGreaterThan(seed.gallery_images.length);
  d.videos.splice(0);
  d.gallery_images.splice(0, 1);
  const next = withMedia(d);
  expect(next.videos).toHaveLength(0);
  expect(next.gallery_images).toHaveLength(count - 1);
});
it("accepts YouTube links, rejects lookalikes and prevents duplicate videos", () => {
  const d = data();
  expect(youtubeId("https://youtube.com/shorts/IA7dJQvZYZc?si=123")).toBe(
    "IA7dJQvZYZc",
  );
  expect(youtubeId("https://youtube.com.example.com/watch?v=IA7dJQvZYZc")).toBe(
    "",
  );
  const row = {
    ...blank("videos", d),
    title: "Performance",
    link: d.videos[0].link,
  };
  expect(update(d, { table: "videos", index: d.videos.length, row })).toContain(
    "already exists",
  );
});
it("saves a separate timed programme for each organiser and rejects backwards dates", () => {
  const d = data();
  for (const organiser of ["JCAC", "Guest"]) {
    const row = {
      ...blank("events", d),
      title: "Music workshop",
      programme: "Workshop",
      organiser,
      start: "2027-04-05T17:00",
      end: "2027-04-05T19:00",
    };
    expect(
      update(d, { table: "events", index: d.events.length, row }),
    ).toBeUndefined();
    expect(d.events.at(-1)).toMatchObject(row);
    expect(
      check("events", { ...row, end: "2027-04-04T17:00" }, d),
    ).toBeTruthy();
  }
});
it("accepts existing JCAC content across every editor", () => {
  const d = data();
  for (const table of Object.keys(fields) as (keyof typeof d)[])
    for (const r of d[table]) expect(check(table, r, d)).toBeUndefined();
});
it("protects active links and rejects conflicting edits", () => {
  const d = data(),
    previous = d.faculty[0];
  expect(
    update(d, { table: "faculty", index: 0, previous, action: "remove" }),
  ).toBeTruthy();
  expect(
    update(d, {
      table: "faculty",
      index: 0,
      previous,
      row: { ...previous, bio: "Updated" },
    }),
  ).toBeUndefined();
  expect(
    update(d, { table: "faculty", index: 0, previous, row: previous }),
  ).toContain("changed");
});
it("clears tickets for free sessions and validates session times", () => {
  const d = data(),
    index = d.uttarayana.findIndex(r=>r.until), previous = d.uttarayana[index];
  expect(
    check("uttarayana", { ...previous, until: previous.from }, d),
  ).toBeTruthy();
  expect(
    update(d, {
      table: "uttarayana",
      index,
      previous,
      row: { ...previous, admission: "Free", ticket: "https://example.org" },
    }),
  ).toBeUndefined();
  expect(d.uttarayana[index].ticket).toBe("");
});
import { popupStatus } from "../lib/studio";
it("limits pop-ups to enabled dates, including both endpoints", () => {
  const d = data();
  const row = {
    ...blank("popups", d),
    title: "Opening",
    body: "Welcome",
    firstDay: "2027-01-22",
  };
  expect(check("popups", row, d)).toBeUndefined();
  expect(popupStatus(row, "2027-01-21")).toBe("Scheduled");
  expect(popupStatus(row, "2027-01-22")).toBe("Active");
  expect(popupStatus(row, "2027-01-23")).toBe("Ended");
  expect(popupStatus({ ...row, lastDay: "2027-01-26" }, "2027-01-26")).toBe(
    "Active",
  );
  expect(popupStatus({ ...row, enabled: false }, "2027-01-22")).toBe("Paused");
  for (const change of [
    { lastDay: "2027-01-20" },
    { firstDay: "2027-02-30" },
    { body: "" },
    { link: "javascript:alert(1)" },
  ])
    expect(check("popups", { ...row, ...change }, d)).toBeTruthy();
});
