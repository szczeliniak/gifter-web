import { flushPromises } from "@vue/test-utils";
import { effectScope } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useFriendsPage } from "./useFriendsPage";
import { pageOf } from "../lib/gifter/testing";

const mocks = vi.hoisted(() => ({
  api: {
    getFriends: vi.fn(),
    getFriendRequests: vi.fn(),
    createFriendRequest: vi.fn(),
    acceptFriendRequest: vi.fn(),
    deleteFriendRequest: vi.fn(),
    removeFriend: vi.fn(),
  },
  withFeedback: vi.fn(<T>(request: Promise<T>) => request),
}));
vi.mock("../services/api", () => ({ api: mocks.api, withFeedback: mocks.withFeedback }));

const user = {
  id: "u1",
  name: "Mia Stone",
  email: "mia.stone@example.com",
  color: "SAGE" as const,
  bio: "",
};
const request = { id: "r1", user, capabilities: ["CAN_ACCEPT" as const] };

async function open() {
  const scope = effectScope();
  const page = scope.run(() => useFriendsPage())!;
  await flushPromises();
  return { page, scope };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.api.getFriends.mockResolvedValue({ friends: [user], page: pageOf([user]) });
  mocks.api.getFriendRequests.mockResolvedValue({
    received: [request],
    page: pageOf([request]),
    sent: [],
    capabilities: ["CAN_INVITE"],
  });
});

describe("useFriendsPage", () => {
  it("loads friends and requests together", async () => {
    const { page, scope } = await open();

    expect(page.friends.value).toEqual([user]);
    expect(page.incoming.value).toEqual([request]);
    expect(page.outgoing.value).toEqual([]);
    expect(page.capabilities.value).toEqual(["CAN_INVITE"]);
    expect(mocks.api.getFriends).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), {
      limit: 50,
      offset: 0,
    });
    expect(mocks.api.getFriendRequests).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), {
      limit: 50,
      offset: 0,
    });
    scope.stop();
  });

  it("reports a failed load once when both requests fail", async () => {
    mocks.api.getFriends.mockRejectedValue(new Error("offline"));
    mocks.api.getFriendRequests.mockRejectedValue(new Error("offline"));

    const { page, scope } = await open();

    expect(page.failed.value).toBe(true);
    expect(mocks.withFeedback).toHaveBeenCalledExactlyOnceWith(
      expect.any(Promise),
      "toast.friendsError",
    );
    scope.stop();
  });

  it("keeps the dialog open when the invitation fails", async () => {
    mocks.api.createFriendRequest.mockRejectedValueOnce(new Error("offline"));
    const { page, scope } = await open();
    page.modal.value = "invite";

    await page.sendRequest("friend@example.com");

    expect(page.modal.value).toBe("invite");
    expect(mocks.api.getFriends).toHaveBeenCalledTimes(1);
    scope.stop();
  });

  it("cancels a sent request and reloads", async () => {
    const { page, scope } = await open();

    await page.cancelRequest({
      id: "r2",
      email: "ola@example.com",
      capabilities: ["CAN_CANCEL"],
    });

    expect(mocks.api.deleteFriendRequest).toHaveBeenCalledExactlyOnceWith("r2");
    expect(mocks.api.acceptFriendRequest).not.toHaveBeenCalled();
    expect(mocks.api.getFriendRequests).toHaveBeenCalledTimes(2);
    expect(mocks.withFeedback.mock.calls.map((call) => call.slice(1))).toContainEqual([
      "toast.cancelRequestError",
      "friends.cancelledSuccess",
    ]);
    scope.stop();
  });

  it("removes the friend the dialog asks about and reloads", async () => {
    const { page, scope } = await open();
    const friend = { ...user, capabilities: ["CAN_REMOVE" as const] };
    page.modal.value = friend;
    expect(page.removing.value).toEqual(friend);

    await page.removeFriend();

    expect(mocks.api.removeFriend).toHaveBeenCalledExactlyOnceWith("u1");
    expect(mocks.api.getFriends).toHaveBeenCalledTimes(2);
    expect(page.modal.value).toBeNull();
    expect(mocks.withFeedback.mock.calls.map((call) => call.slice(1))).toContainEqual([
      "toast.removeFriendError",
      "friends.removedSuccess",
    ]);
    scope.stop();
  });

  it("removes nobody while the invitation is open", async () => {
    const { page, scope } = await open();
    page.modal.value = "invite";

    expect(page.removing.value).toBeNull();
    expect(page.removeFriend()).toBeUndefined();

    expect(mocks.api.removeFriend).not.toHaveBeenCalled();
    scope.stop();
  });
});
