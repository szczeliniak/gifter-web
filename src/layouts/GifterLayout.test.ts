import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, onMounted } from "vue";
import AppSidebar from "../components/AppSidebar.vue";
import GifterLayout from "./GifterLayout.vue";

const mocks = vi.hoisted(() => ({
  signOutAndRevoke: vi.fn(),
  route: { path: "/" },
  currentUser: { value: null } as { value: { id: string } | null },
}));
vi.mock("vue-router", async (original) => {
  const { reactive } = await import("vue");
  mocks.route = reactive({ path: "/" });
  return { ...(await original<typeof import("vue-router")>()), useRoute: () => mocks.route };
});
vi.mock("../composables/useSession", async () => {
  const { shallowRef } = await import("vue");
  mocks.currentUser = shallowRef(null);
  return { useSession: () => ({ currentUser: mocks.currentUser }) };
});
vi.mock("../services/api", () => ({ signOutAndRevoke: mocks.signOutAndRevoke }));

const mountLayout = () =>
  mount(GifterLayout, {
    attachTo: document.body,
    global: { stubs: { AppSidebar: true, RouterView: true } },
  });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.currentUser.value = { id: "alex" };
});

describe("GifterLayout", () => {
  it("shows the sidebar next to the current page", () => {
    const layout = mountLayout();

    expect(layout.findComponent(AppSidebar).exists()).toBe(true);
    expect(layout.find("main router-view-stub").exists()).toBe(true);
  });

  it("signs out from the header button", async () => {
    const layout = mountLayout();

    await layout.get('[aria-label="Sign out"]').trigger("click");

    expect(mocks.signOutAndRevoke).toHaveBeenCalledTimes(1);
  });

  it("lets the keyboard skip the navigation", async () => {
    const layout = mountLayout();
    const link = layout.get("a");
    expect(link.text()).toBe("Skip to content");

    await link.trigger("click");

    expect(document.activeElement).toBe(layout.get("main").element);
    layout.unmount();
  });

  it("moves focus to the content when the page changes", async () => {
    mocks.route.path = "/";
    const layout = mountLayout();
    expect(document.activeElement).not.toBe(layout.get("main").element);

    mocks.route.path = "/friends";
    await flushPromises();

    expect(document.activeElement).toBe(layout.get("main").element);
    layout.unmount();
  });

  it("loads the page again only when another account takes over", async () => {
    const pageMounted = vi.fn();
    const RouterView = defineComponent({
      setup() {
        onMounted(pageMounted);
        return () => h("div");
      },
    });
    mount(GifterLayout, { global: { stubs: { AppSidebar: true, RouterView } } });

    mocks.currentUser.value = { id: "alex" };
    await nextTick();
    expect(pageMounted).toHaveBeenCalledTimes(1);

    mocks.currentUser.value = { id: "mia" };
    await nextTick();
    expect(pageMounted).toHaveBeenCalledTimes(2);

    mocks.currentUser.value = null;
    await nextTick();
    expect(pageMounted).toHaveBeenCalledTimes(2);
  });
});
