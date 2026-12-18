import { afterEach, describe, expect, it } from "vitest";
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
