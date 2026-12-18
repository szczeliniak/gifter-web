import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { setLocale } from "./i18n";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  meta: {} as Record<string, boolean | string>,
  query: {} as Record<string, string>,
  expired: { value: false },
  signedIn: { value: false } as { value: boolean },
}));
vi.mock("vue-router", () => ({
  useRoute: () => ({
    get meta() {
      return mocks.meta;
    },
  }),
  useRouter: () => ({
    push: mocks.push,
    currentRoute: { value: { meta: mocks.meta, query: mocks.query, fullPath: "/history" } },
  }),
}));
vi.mock("./composables/useSession", async () => {
  const { shallowRef } = await import("vue");
  mocks.signedIn = shallowRef(false);
  return { useSession: () => ({ signedIn: mocks.signedIn, expired: mocks.expired }) };
});

const mounted: VueWrapper[] = [];
const mountApp = () => {
  const app = mount(App, { global: { stubs: ["RouterView", "ToastHost"] } });
  mounted.push(app);
  return app;
};

afterEach(() => mounted.splice(0).forEach((app) => app.unmount()));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.signedIn.value = false;
  mocks.expired.value = false;
  mocks.query = {};
  setLocale("en");
});

describe("App session redirects", () => {
  it("leaves a protected page when the session ends", async () => {
    mocks.meta = { requiresAuth: true };
    mocks.signedIn.value = true;
    mountApp();

    mocks.signedIn.value = false;
    await nextTick();

    expect(mocks.push).toHaveBeenCalledExactlyOnceWith({ name: "sign-in" });
  });

  it("remembers the page an expired session was on", async () => {
    mocks.meta = { requiresAuth: true };
    mocks.signedIn.value = true;
    mountApp();

    mocks.expired.value = true;
    mocks.signedIn.value = false;
    await nextTick();

    expect(mocks.push).toHaveBeenCalledExactlyOnceWith({
      name: "sign-in",
      query: { redirect: "/history" },
    });
  });

  it("returns to the remembered page when a session starts", async () => {
    mocks.meta = { guestOnly: true };
    mocks.query = { redirect: "/friends" };
    mountApp();

    mocks.signedIn.value = true;
    await nextTick();

    expect(mocks.push).toHaveBeenCalledExactlyOnceWith("/friends");
  });

  it("leaves the sign-in page when a session starts", async () => {
    mocks.meta = { guestOnly: true };
    mountApp();

    mocks.signedIn.value = true;
    await nextTick();

    expect(mocks.push).toHaveBeenCalledExactlyOnceWith({ name: "home" });
  });

  it("stays put on a page open to everyone", async () => {
    mocks.meta = {};
    mountApp();

    mocks.signedIn.value = true;
    await nextTick();

    expect(mocks.push).not.toHaveBeenCalled();
  });
});

describe("App document metadata", () => {
  it("follows the active language", async () => {
    mocks.meta = {};
    mountApp();
    expect(document.documentElement.lang).toBe("en");

    setLocale("pl");
    await nextTick();

    expect(document.documentElement.lang).toBe("pl");
    expect(document.title).not.toBe("");
  });

  it("names the current page in the tab title", async () => {
    mocks.meta = { title: "nav.friends" };
    mountApp();
    expect(document.title).toBe("Friends — Gifter");

    setLocale("pl");
    await nextTick();

    expect(document.title).toBe("Znajomi — Gifter");
  });
});
