// @vitest-environment jsdom
import React from "react";
import { it, expect } from "vitest";
import { render } from "@testing-library/react";
import { day, safe, instant } from "../src/data";
import Form from "../src/Form";
it("uses India dates", () =>
  expect(day(new Date("2025-01-01T19:00Z"))).toBe("2025-01-02"));
it("parses local performances", () =>
  expect(instant("2025-01-01T17:30")).toBe(Date.parse("2025-01-01T12:00Z")));
it("restricts links", () => expect(safe("javascript:alert(1)")).toBe(""));
it("disables submissions in preview", () =>
  expect(
    render(<Form kind={5} />).getByText(/submissions disabled/),
  ).toBeTruthy());
