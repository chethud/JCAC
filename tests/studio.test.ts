import { it, expect } from "vitest";
import { check, fields, update } from "../lib/studio";
import seed from "../src/preview.json";
import utt from "../src/uttarayana.json";
const data = () => structuredClone({ ...seed, uttarayana: utt });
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
    previous = d.uttarayana[0];
  expect(
    check("uttarayana", { ...previous, until: previous.from }, d),
  ).toBeTruthy();
  expect(
    update(d, {
      table: "uttarayana",
      index: 0,
      previous,
      row: { ...previous, admission: "Free", ticket: "https://example.org" },
    }),
  ).toBeUndefined();
  expect(d.uttarayana[0].ticket).toBe("");
});
