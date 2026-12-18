import { describe, expect, it } from "vitest";
import { wishlistRoute } from "./routes";

describe("wishlistRoute", () => {
  it("selects the wishlist of the given user", () => {
    expect(wishlistRoute("u 1")).toEqual({ name: "user-wishlist", params: { userId: "u 1" } });
  });
});
