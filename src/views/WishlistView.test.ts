import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { appToday } from "../lib/gifter";
import { flushValidation } from "../lib/validation/testing";
import WishlistView from "./WishlistView.vue";
import { pageOf } from "../lib/gifter/testing";

const mocks = vi.hoisted(() => ({
  params: {} as Record<string, string>,
  api: {
    getMyWishlist: vi.fn(),
    getWishlist: vi.fn(),
    createWishlistItem: vi.fn(),
    updateWishlistItem: vi.fn(),
    deleteWishlistItem: vi.fn(),
    reserveWishlistItem: vi.fn(),
  },
}));
vi.mock("vue-router", async (original) => ({
  ...(await original<typeof import("vue-router")>()),
  useRoute: () => ({ params: mocks.params }),
}));
vi.mock("../composables/useSession", () => ({
  useSession: () => ({ currentUser: { value: { id: "me" } } }),
}));
vi.mock("../services/api", () => ({
  api: mocks.api,
  withFeedback: <T>(request: Promise<T>) => request,
}));

const wish = {
  id: "w1",
  name: "Tote bag",
  description: "Canvas",
  kind: "WISH",
  reserved: false,
  capabilities: ["CAN_EDIT" as const, "CAN_DELETE" as const, "CAN_RESERVE" as const],
};

const owner = {
  name: "Mia",
  email: "mia@example.com",
  color: "SAGE",
  bio: "",
  receivedCount: 4,
  givenCount: 6,
};

async function openWishlist(userId = "me") {
  mocks.params = { userId };
  const view = mount(WishlistView, { global: { stubs: { teleport: true } } });
  await flushPromises();
  return view;
}
const titles = (view: Awaited<ReturnType<typeof openWishlist>>) =>
  view.findAll("article h3").map((title) => title.text());

beforeEach(() => {
  vi.clearAllMocks();
  mocks.api.getMyWishlist.mockResolvedValue({
    items: [wish],
    page: pageOf([wish]),
    capabilities: ["CAN_ADD_WISH"],
  });
  mocks.api.getWishlist.mockResolvedValue({
    owner,
    items: [wish],
    page: pageOf([wish]),
    capabilities: ["CAN_SUGGEST"],
  });
});

describe("WishlistView writes", () => {
  it("shows the list returned after adding, editing and removing", async () => {
    const view = await openWishlist();

    const listed = (...items: { id: string; name: string; description?: string }[]) =>
      mocks.api.getMyWishlist.mockResolvedValueOnce({
        items: items.map((item) => ({ ...wish, ...item })),
        page: pageOf(items.map((item) => ({ ...wish, ...item }))),
        capabilities: ["CAN_ADD_WISH"],
      });

    listed(wish, { id: "w2", name: "Plant", description: "" });
    await view.get("header button").trigger("click");
    await view.get("dialog input").setValue("  Plant ");
    await view.get("dialog form").trigger("submit");
    await flushValidation();
    expect(titles(view)).toEqual(["Tote bag", "Plant"]);
    expect(mocks.api.createWishlistItem).toHaveBeenCalledExactlyOnceWith({
      userId: "me",
      kind: "WISH",
      name: "Plant",
      description: "",
    });

    listed(wish, { id: "w2", name: "Cactus" });
    await view.get('[aria-label="Edit Plant"]').trigger("click");
    await view.get("dialog input").setValue("Cactus");
    await view.get("dialog form").trigger("submit");
    await flushValidation();
    expect(titles(view)).toEqual(["Tote bag", "Cactus"]);
    expect(mocks.api.updateWishlistItem).toHaveBeenCalledExactlyOnceWith("w2", {
      name: "Cactus",
      description: "",
    });

    listed({ id: "w2", name: "Cactus" });
    await view.get('[aria-label="Delete Tote bag"]').trigger("click");
    await view.get('[data-testid="confirm"]').trigger("click");
    await flushPromises();
    expect(titles(view)).toEqual(["Cactus"]);
    expect(mocks.api.deleteWishlistItem).toHaveBeenCalledExactlyOnceWith("w1");

    expect(mocks.api.getMyWishlist).toHaveBeenCalledTimes(4);
    expect(mocks.api.getWishlist).not.toHaveBeenCalled();
  });

  it("marks a friend's item as reserved", async () => {
    mocks.api.getWishlist.mockResolvedValueOnce({
      owner,
      items: [wish],
      page: pageOf([wish]),
      capabilities: ["CAN_SUGGEST"],
    });
    const view = await openWishlist("friend");
    expect(view.get("h1").text()).toContain("Mia");

    mocks.api.getWishlist.mockResolvedValueOnce({
      owner,
      items: [{ ...wish, reserved: true }],
      page: pageOf([{ ...wish, reserved: true }]),
      capabilities: ["CAN_SUGGEST"],
    });
    await view.get("article button").trigger("click");
    await view.get("dialog form").trigger("submit");
    await flushValidation();

    expect(view.get("article").text()).toContain("Reserved");
    expect(mocks.api.reserveWishlistItem).toHaveBeenCalledExactlyOnceWith("w1", appToday());
    expect(mocks.api.getWishlist.mock.calls).toEqual(
      Array.from({ length: 2 }, () => [
        "friend",
        expect.any(AbortSignal),
        { limit: 50, offset: 0 },
      ]),
    );
  });

  it("keeps the list unchanged when a write fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.api.deleteWishlistItem.mockRejectedValue(new Error("offline"));
    const view = await openWishlist();

    await view.get('[aria-label="Delete Tote bag"]').trigger("click");
    await view.get('[data-testid="confirm"]').trigger("click");
    await flushPromises();

    expect(titles(view)).toEqual(["Tote bag"]);
    expect(view.find("dialog").exists()).toBe(true);
    expect(mocks.api.getMyWishlist).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), {
      limit: 50,
      offset: 0,
    });
    expect(log).not.toHaveBeenCalled();
  });
});

describe("WishlistView header actions", () => {
  it.each([
    [["CAN_ADD_WISH"], ["＋ Add a gift idea"]],
    [["CAN_SUGGEST"], ["＋ Suggest a secret gift"]],
    [[], []],
  ])("offers what the list capabilities %j allow", async (capabilities, expected) => {
    mocks.api.getMyWishlist.mockResolvedValue({ items: [], page: pageOf([]), capabilities });

    const view = await openWishlist();

    expect(view.findAll("header button").map((button) => button.text())).toEqual(expected);
  });
});

describe("WishlistView owner", () => {
  it("shows the profile and counts on a friend's list", async () => {
    const view = await openWishlist("friend");

    expect(view.findAll("dd").map((value) => value.text())).toEqual(["4", "6"]);
    expect(view.text()).toContain("mia@example.com");
    expect(mocks.api.getWishlist).toHaveBeenCalledExactlyOnceWith(
      "friend",
      expect.any(AbortSignal),
      {
        limit: 50,
        offset: 0,
      },
    );
  });

  it("shows none on the own list", async () => {
    const view = await openWishlist();

    expect(view.find("dl").exists()).toBe(false);
    expect(mocks.api.getWishlist).not.toHaveBeenCalled();
  });
});

describe("WishlistView paging", () => {
  it("loads the next page of the own list below the first", async () => {
    const more = { ...wish, id: "w2", name: "Plant" };
    mocks.api.getMyWishlist
      .mockResolvedValueOnce({
        items: [wish],
        page: { total: 2, limit: 50, offset: 0 },
        capabilities: [],
      })
      .mockResolvedValueOnce({
        items: [more],
        page: { total: 2, limit: 50, offset: 50 },
        capabilities: [],
      });
    const view = await openWishlist();
    expect(titles(view)).toEqual([wish.name]);

    await view
      .findAll("button")
      .find((button) => button.text() === "Load more")!
      .trigger("click");
    await flushPromises();

    expect(titles(view)).toEqual([wish.name, "Plant"]);
    expect(view.text()).not.toContain("Load more");
    expect(mocks.api.getMyWishlist).toHaveBeenLastCalledWith(expect.any(AbortSignal), {
      limit: 50,
      offset: 50,
    });
  });
});
