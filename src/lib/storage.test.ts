import { afterEach, describe, expect, it, vi } from "vitest";
import { readItem, removeItem, writeItem } from "./storage";

afterEach(() => localStorage.clear());

describe("storage", () => {
  it("stores, reads and removes a value", () => {
    expect(writeItem("key", "value")).toBe(true);
    expect(readItem("key")).toBe("value");

    removeItem("key");

    expect(readItem("key")).toBeNull();
  });

  it("tolerates unavailable storage", () => {
    const failure = () => {
      throw new Error("blocked");
    };
    vi.spyOn(localStorage, "getItem").mockImplementation(failure);
    vi.spyOn(localStorage, "setItem").mockImplementation(failure);
    vi.spyOn(localStorage, "removeItem").mockImplementation(failure);

    expect(readItem("key")).toBeNull();
    expect(writeItem("key", "value")).toBe(false);
    expect(() => removeItem("key")).not.toThrow();
  });
});
