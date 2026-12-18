import type { RouteLocationRaw } from "vue-router";

export function wishlistRoute(userId: string): RouteLocationRaw {
  return { name: "user-wishlist", params: { userId } };
}

export function signInRoute(returnTo?: string): RouteLocationRaw {
  return returnTo && returnTo !== "/"
    ? { name: "sign-in", query: { redirect: returnTo } }
    : { name: "sign-in" };
}

/** Where to go after signing in. The value comes from the address, so only a path is accepted. */
export function returnTarget(redirect: unknown): RouteLocationRaw {
  return typeof redirect === "string" && /^\/(?!\/)/.test(redirect) ? redirect : { name: "home" };
}
