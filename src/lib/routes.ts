import type { RouteLocationRaw } from "vue-router";

/** Link to another user's wishlist. The own list is the "wishlist" route. */
export function wishlistRoute(userId: string): RouteLocationRaw {
  return { name: "user-wishlist", params: { userId } };
}
