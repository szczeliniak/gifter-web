import { flushPromises } from "@vue/test-utils";
import { effectScope, nextTick } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useWishlistPage } from "./useWishlistPage";
import { pageOf } from "../lib/gifter/testing";

const mocks = vi.hoisted(() => ({
  route: { params: {} as Record<string, string> },
  api: {
    getMyWishlist: vi.fn(),
    getWishlist: vi.fn(),
    createWishlistItem: vi.fn(),
    updateWishlistItem: vi.fn(),
    deleteWishlistItem: vi.fn(),
    reserveWishlistItem: vi.fn(),
  },
  withFeedback: vi.fn(<T>(request: Promise<T>) => request),
}));
vi.mock("vue-router", async () => {
  const { reactive } = await import("vue");
  mocks.route = reactive({ params: {} as Record<string, string> });
  return { useRoute: () => mocks.route };
});
vi.mock("./useSession", () => ({
  useSession: () => ({ currentUser: { value: { id: "me" } } }),
}));
vi.mock("../services/api", () => ({
  api: mocks.api,
  withFeedback: mocks.withFeedback,
}));

const wish = {
  id: "w1",
  name: "Tote bag",
  description: "Canvas",
  kind: "WISH" as const,
  reserved: false,
  capabilities: ["CAN_EDIT" as const, "CAN_DELETE" as const, "CAN_RESERVE" as const],
};

async function open(userId?: string) {
  mocks.route.params = userId ? { userId } : {};
  const scope = effectScope();
  const page = scope.run(() => useWishlistPage())!;
  await flushPromises();
  return { page, scope };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.api.getMyWishlist.mockResolvedValue({
    items: [wish],
    page: pageOf([wish]),
    capabilities: ["CAN_ADD_WISH"],
  });
  mocks.api.getWishlist.mockResolvedValue({
    owner: { name: "Mia", email: "mia@example.com" },
    items: [wish],
    page: pageOf([wish]),
    capabilities: ["CAN_SUGGEST"],
  });
});

describe("useWishlistPage", () => {
  it("loads the own list by default", async () => {
    const { page, scope } = await open();

    expect(page.own.value).toBe(true);
    expect(page.items.value).toEqual([wish]);
    expect(page.owner.value).toBeUndefined();
    expect(mocks.api.getMyWishlist).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), {
      limit: 50,
      offset: 0,
    });
    expect(mocks.api.getWishlist).not.toHaveBeenCalled();
    scope.stop();
  });

  it("loads a friend's list, which names its owner", async () => {
    mocks.api.getWishlist.mockResolvedValue({
      owner: { name: "Mia" },
      items: [],
      page: pageOf([]),
      capabilities: [],
    });
    const { page, scope } = await open("friend");

    expect(page.own.value).toBe(false);
    expect(page.owner.value?.name).toBe("Mia");
    expect(mocks.api.getWishlist).toHaveBeenCalledExactlyOnceWith(
      "friend",
      expect.any(AbortSignal),
      {
        limit: 50,
        offset: 0,
      },
    );
    scope.stop();
  });

  it("loads the list again after each write", async () => {
    const { page, scope } = await open("friend");
    const listed = (name: string) =>
      mocks.api.getWishlist.mockResolvedValueOnce({
        items: [{ ...wish, name }],
        page: pageOf([{ ...wish, name }]),
        capabilities: [],
      });
    const names = () => page.items.value.map((item) => item.name);

    listed("Plant");
    page.modal.value = { type: "SUGGESTION" };
    await page.saveItem({ name: "Plant", description: "" });
    expect(mocks.api.createWishlistItem).toHaveBeenCalledExactlyOnceWith({
      userId: "friend",
      kind: "SUGGESTION",
      name: "Plant",
      description: "",
    });
    expect(names()).toEqual(["Plant"]);
    expect(page.modal.value).toBeNull();

    listed("Cactus");
    page.modal.value = { type: "WISH", item: wish };
    await page.saveItem({ name: "Cactus", description: "" });
    expect(mocks.api.updateWishlistItem).toHaveBeenCalledExactlyOnceWith("w1", {
      name: "Cactus",
      description: "",
    });
    expect(names()).toEqual(["Cactus"]);

    listed("Reserved");
    page.modal.value = { type: "reserve", item: wish };
    await page.reserveItem("2026-03-05");
    expect(mocks.api.reserveWishlistItem).toHaveBeenCalledExactlyOnceWith("w1", "2026-03-05");
    expect(names()).toEqual(["Reserved"]);

    mocks.api.getWishlist.mockResolvedValueOnce({ items: [], page: pageOf([]), capabilities: [] });
    page.modal.value = { type: "delete", item: wish };
    await page.deleteItem();
    expect(mocks.api.deleteWishlistItem).toHaveBeenCalledExactlyOnceWith("w1");
    expect(names()).toEqual([]);
    expect(mocks.api.getWishlist).toHaveBeenCalledTimes(5);
    scope.stop();
  });

  it("keeps showing the current list when a write for another one finishes", async () => {
    const { page, scope } = await open("friend");
    let finish: () => void = () => {};
    mocks.api.deleteWishlistItem.mockReturnValue(
      new Promise<void>((resolve) => (finish = resolve)),
    );
    page.modal.value = { type: "delete", item: wish };
    const pending = page.deleteItem();

    mocks.api.getWishlist.mockResolvedValue({
      items: [{ ...wish, id: "w9", name: "Mug" }],
      page: pageOf([{ ...wish, id: "w9", name: "Mug" }]),
      capabilities: [],
    });
    mocks.route.params = { userId: "other" };
    await nextTick();
    await flushPromises();
    finish();
    await pending;

    expect(page.items.value.map((item) => item.name)).toEqual(["Mug"]);
    expect(mocks.api.getWishlist).toHaveBeenLastCalledWith("other", expect.any(AbortSignal), {
      limit: 50,
      offset: 0,
    });
    expect(mocks.api.deleteWishlistItem).toHaveBeenCalledExactlyOnceWith("w1");
    scope.stop();
  });

  it.each([
    ["adding a wish", "WISH", undefined, "toast.saveGiftError", "toast.giftAdded"],
    ["editing a wish", "WISH", wish, "toast.updateGiftError", "toast.itemUpdated"],
    [
      "editing a suggestion",
      "SUGGESTION",
      wish,
      "toast.updateGiftError",
      "toast.suggestionUpdated",
    ],
  ] as const)("reports the outcome of %s", async (_, type, item, errorKey, successKey) => {
    const { page, scope } = await open();
    mocks.withFeedback.mockClear();
    page.modal.value = item ? { type, item } : { type };

    await page.saveItem({ name: "Plant", description: "" });

    expect(mocks.withFeedback.mock.calls[0]?.slice(1)).toEqual([errorKey, successKey]);
    scope.stop();
  });

  it("does nothing when the open modal does not match the action", async () => {
    const { page, scope } = await open();

    expect(page.deleteItem()).toBeUndefined();
    expect(page.reserveItem("2026-03-05")).toBeUndefined();
    expect(page.saveItem({ name: "x", description: "" })).toBeUndefined();

    expect(mocks.api.deleteWishlistItem).not.toHaveBeenCalled();
    expect(mocks.api.reserveWishlistItem).not.toHaveBeenCalled();
    expect(mocks.api.createWishlistItem).not.toHaveBeenCalled();
    expect(mocks.api.updateWishlistItem).not.toHaveBeenCalled();
    scope.stop();
  });
});
