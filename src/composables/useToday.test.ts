import { afterEach, describe, expect, it, vi } from "vitest";
import { useToday } from "./useToday";

afterEach(() => vi.useRealTimers());

describe("useToday", () => {
  it("moves to the new day when the window regains focus", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-05T23:01:00Z"));

    window.dispatchEvent(new Event("focus"));

    expect(useToday().value).toBe("2026-01-06");
  });

  it("moves to the new day when the page becomes visible again", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-07T08:00:00Z"));

    document.dispatchEvent(new Event("visibilitychange"));

    expect(useToday().value).toBe("2026-01-07");
  });

  it("shares one date between all users", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-08T08:00:00Z"));
    const first = useToday();
    const second = useToday();

    window.dispatchEvent(new Event("focus"));

    expect(first.value).toBe("2026-01-08");
    expect(second.value).toBe("2026-01-08");
  });
});
