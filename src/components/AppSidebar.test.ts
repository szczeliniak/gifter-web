import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { useSession } from "../composables/useSession";
import { router } from "../router";
import AppSidebar from "./AppSidebar.vue";

const { signOut, startSession } = useSession();

afterEach(async () => {
  signOut();
  await router.push("/sign-in");
});

async function mountSidebar(path = "/") {
  startSession("token", { id: "me", name: "Alex Kim", color: "PEACH" });
  await router.push(path);
  return mount(AppSidebar, { global: { plugins: [router] } });
}
const highlighted = (sidebar: Awaited<ReturnType<typeof mountSidebar>>) =>
  sidebar.findAll("nav a.active").map((anchor) => anchor.attributes("href"));

describe("AppSidebar", () => {
  it("links to every section and shows the signed-in user", async () => {
    const sidebar = await mountSidebar();

    expect(sidebar.findAll("nav a").map((anchor) => anchor.attributes("href"))).toEqual([
      "/",
      "/wishlist",
      "/friends",
      "/reservations",
      "/history",
    ]);
    expect(sidebar.text()).toContain("Alex Kim");
  });

  it("leads to the profile from the name of the signed-in user", async () => {
    const sidebar = await mountSidebar("/profile");
    const link = sidebar.get('a[href="/profile"]');

    expect(link.text()).toContain("Alex Kim");
    expect(link.text()).toContain("My profile");
    expect(link.attributes("aria-current")).toBe("page");
    expect(highlighted(sidebar)).toEqual([]);
  });

  it("highlights My wishlist on the own list", async () => {
    const sidebar = await mountSidebar("/wishlist");

    expect(highlighted(sidebar)).toEqual(["/wishlist"]);
    expect(sidebar.get('nav a[href="/wishlist"]').attributes("aria-current")).toBe("page");
  });

  it("does not highlight My wishlist on a friend's list", async () => {
    const sidebar = await mountSidebar("/users/friend/wishlist");
    await flushPromises();

    expect(highlighted(sidebar)).toEqual([]);
  });
});
