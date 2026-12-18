import { describe, expect, it } from "vitest";
import { returnTarget, signInRoute, wishlistRoute } from "./routes";

describe("wishlistRoute", () => {
  it("selects the wishlist of the given user", () => {
    expect(wishlistRoute("u 1")).toEqual({ name: "user-wishlist", params: { userId: "u 1" } });
  });
});

describe("signInRoute", () => {
  it("remembers the address to return to", () => {
    expect(signInRoute("/history?tab=1")).toEqual({
      name: "sign-in",
      query: { redirect: "/history?tab=1" },
    });
  });

  it("remembers nothing without an address, or for the start page", () => {
    expect(signInRoute()).toEqual({ name: "sign-in" });
    expect(signInRoute("/")).toEqual({ name: "sign-in" });
  });
});

describe("returnTarget", () => {
  it("returns to a path of the app", () => {
    expect(returnTarget("/friends")).toBe("/friends");
  });

  it.each([undefined, null, "", "friends", "//evil.example", "https://evil.example", ["/a"]])(
    "goes home instead of %j",
    (value) => {
      expect(returnTarget(value)).toEqual({ name: "home" });
    },
  );
});
