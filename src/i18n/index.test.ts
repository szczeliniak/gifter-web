import { afterEach, describe, expect, it, vi } from "vitest";
import { formatDate, plural, setLocale, t, type MessageKey } from ".";
import en from "./en.json";
import pl from "./pl.json";

afterEach(() => setLocale("en"));

describe("plural", () => {
  it.each([
    [0, "wishes to discover"],
    [1, "wish to discover"],
    [2, "wishes to discover"],
  ])("picks the English form for %i", (count, expected) => {
    expect(plural("dashboard.wishesToDiscover", count)).toBe(expected);
  });

  it.each([
    [0, "pomysłów na prezent"],
    [1, "pomysł na prezent"],
    [3, "pomysły na prezent"],
    [5, "pomysłów na prezent"],
    [12, "pomysłów na prezent"],
    [22, "pomysły na prezent"],
  ])("picks the Polish form for %i", (count, expected) => {
    setLocale("pl");

    expect(plural("dashboard.wishesToDiscover", count)).toBe(expected);
  });
});

describe("plural fallback", () => {
  it("uses the many form when the language has no form for the category", () => {
    vi.spyOn(Intl.PluralRules.prototype, "select").mockReturnValue("few");

    expect(plural("dashboard.wishesToDiscover", 3)).toBe("wishes to discover");
  });
});

describe("messages", () => {
  const withoutFew = (keys: string[]) => keys.filter((key) => !key.endsWith(".few")).sort();

  it("have the same keys in both languages, apart from the Polish .few forms", () => {
    expect(withoutFew(Object.keys(en))).toEqual(withoutFew(Object.keys(pl)));
    expect(Object.keys(en).filter((key) => key.endsWith(".few"))).toEqual([]);
  });

  it("have a .one and a .many form for every plural message in both languages", () => {
    const bases = Object.keys(pl)
      .filter((key) => key.endsWith(".many"))
      .map((key) => key.slice(0, -".many".length));

    for (const messages of [en, pl] as Record<string, string>[]) {
      for (const base of bases) {
        expect(messages).toHaveProperty([`${base}.one`]);
        expect(messages).toHaveProperty([`${base}.many`]);
      }
    }
  });
});

describe("t", () => {
  it("returns the key of a missing message, such as for a value the backend added", () => {
    const unknown = "reservations.status.NEW" as MessageKey;

    expect(t(unknown)).toBe("reservations.status.NEW");
  });
});

describe("formatDate", () => {
  it("follows the active language", () => {
    expect(formatDate("2026-03-05")).toBe("Mar 5, 2026");

    setLocale("pl");

    expect(formatDate("2026-03-05")).toBe("5 mar 2026");
  });
});
