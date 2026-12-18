import { afterEach, describe, expect, it, vi } from "vitest";
import { useSession } from "./composables/useSession";
import { router } from "./router";

const { signOut, startSession } = useSession();

afterEach(async () => {
  signOut();
  await router.push("/sign-in");
});

describe("router guard", () => {
  it("sends a guest from a protected page to sign-in", async () => {
    await router.push("/history");

    expect(router.currentRoute.value.name).toBe("sign-in");
  });

  it("remembers the protected page a guest asked for", async () => {
    await router.push("/users/2/wishlist");

    expect(router.currentRoute.value.query).toEqual({ redirect: "/users/2/wishlist" });

    await router.push("/");
    expect(router.currentRoute.value.query).toEqual({});
  });

  it("sends a signed-in user from sign-in to the dashboard", async () => {
    startSession("token", { id: "1", name: "Alex", color: "PEACH" });
    await router.push("/history");
    expect(router.currentRoute.value.name).toBe("history");

    await router.push("/sign-in");

    expect(router.currentRoute.value.name).toBe("home");
  });

  it("sends unknown addresses to the dashboard, or to sign-in for a guest", async () => {
    await router.push("/nowhere");
    expect(router.currentRoute.value.name).toBe("sign-in");

    startSession("token", { id: "1", name: "Alex", color: "PEACH" });
    await router.push("/nowhere");
    expect(router.currentRoute.value.name).toBe("home");
  });

  it("keeps the own wishlist under one address", async () => {
    startSession("token", { id: "1", name: "Alex", color: "PEACH" });

    await router.push("/users/2/wishlist");
    expect(router.currentRoute.value.name).toBe("user-wishlist");
    expect(router.currentRoute.value.params).toEqual({ userId: "2" });

    await router.push("/users/1/wishlist");
    expect(router.currentRoute.value.fullPath).toBe("/wishlist");
  });

  it("shows registration to a guest only", async () => {
    await router.push("/register");
    expect(router.currentRoute.value.name).toBe("register");

    startSession("token", { id: "1", name: "Alex", color: "PEACH" });
    await router.push("/history");
    await router.push("/register");

    expect(router.currentRoute.value.name).toBe("home");
  });

  it("opens email verification with and without a session", async () => {
    await router.push("/verify-email?token=abc");
    expect(router.currentRoute.value.name).toBe("verify-email");

    startSession("token", { id: "1", name: "Alex", color: "PEACH" });
    await router.push("/history");
    await router.push("/verify-email?token=abc");

    expect(router.currentRoute.value.name).toBe("verify-email");
  });

  it("keeps the request for a reset to guests, and the reset itself open to everyone", async () => {
    await router.push("/forgot-password");
    expect(router.currentRoute.value.name).toBe("forgot-password");
    await router.push("/reset-password?token=abc");
    expect(router.currentRoute.value.name).toBe("reset-password");

    startSession("token", { id: "1", name: "Alex", color: "PEACH" });
    await router.push("/forgot-password");
    expect(router.currentRoute.value.name).toBe("home");
    await router.push("/reset-password?token=abc");
    expect(router.currentRoute.value.name).toBe("reset-password");
  });
});

describe("a view that cannot be loaded", () => {
  const missingFile = "Failed to fetch dynamically imported module: /assets/View.js";

  async function openBroken(message: string, { firstPage = false } = {}) {
    vi.resetModules();
    const { router: fresh } = await import("./router");
    const reload = vi.spyOn(window.location, "assign").mockImplementation(() => {});
    fresh.addRoute({ path: "/broken", component: () => Promise.reject(new TypeError(message)) });
    if (!firstPage) await fresh.push("/sign-in");

    await expect(fresh.push("/broken?tab=1")).rejects.toThrow(message);
    return reload;
  }

  it.each([
    missingFile,
    "error loading dynamically imported module: /assets/View.js",
    "Importing a module script failed.",
    "Unable to preload CSS for /assets/View.css",
  ])("loads the page again at the target after: %s", async (message) => {
    const reload = await openBroken(message);

    expect(reload).toHaveBeenCalledExactlyOnceWith("/broken?tab=1");
  });

  it("does not reload for another error", async () => {
    const reload = await openBroken("View is not a function");

    expect(reload).not.toHaveBeenCalled();
  });

  it("does not reload on the first page, which would repeat without end", async () => {
    const reload = await openBroken(missingFile, { firstPage: true });

    expect(reload).not.toHaveBeenCalled();
  });
});
