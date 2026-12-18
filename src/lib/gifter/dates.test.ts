import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidDate, appToday, maxDate, prettyDate } from "./dates";

afterEach(() => vi.useRealTimers());

describe("appToday", () => {
  it.each([
    ["winter, an hour ahead of UTC", "2026-01-05T23:30:00Z", "2026-01-06"],
    ["summer, two hours ahead of UTC", "2026-07-05T22:30:00Z", "2026-07-06"],
    ["before midnight in the app's time zone", "2026-01-05T22:30:00Z", "2026-01-05"],
  ])("gives the date in the app's time zone: %s", (_, instant, expected) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(instant));

    expect(appToday()).toBe(expected);
  });
});

describe("handover date range", () => {
  const today = "2026-01-10";

  it("ends six calendar months ahead", () => {
    expect(maxDate(today)).toBe("2026-07-10");
  });

  it.each([
    ["2026-01-10", true],
    ["2026-07-10", true],
    ["2026-01-09", false],
    ["2026-07-11", false],
    ["2026-02-30", false],
    ["10.02.2026", false],
    ["", false],
  ])("validates %s as %s", (date, expected) => {
    expect(isValidDate(date, today)).toBe(expected);
  });
});

describe("prettyDate", () => {
  it("formats for the chosen language", () => {
    expect(prettyDate("2026-03-05", "en")).toBe("Mar 5, 2026");
    expect(prettyDate("2026-03-05", "pl")).toBe("5 mar 2026");
  });
});
