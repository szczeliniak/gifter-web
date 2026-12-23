import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../lib/gifter";
import { api, signOutAndRevoke, withFeedback } from "./api";

const mocks = vi.hoisted(() => ({
  signedIn: { value: true },
  signOut: vi.fn(),
  expireSession: vi.fn(),
  showSuccess: vi.fn(),
  showError: vi.fn(),
}));
vi.mock("../composables/useSession", () => ({
  useSession: () => ({
    signedIn: mocks.signedIn,
    signOut: mocks.signOut,
    expireSession: mocks.expireSession,
    getToken: () => null,
  }),
}));
vi.mock("../lib/toast", () => ({
  showSuccess: mocks.showSuccess,
  showError: mocks.showError,
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.signedIn.value = true;
  mocks.expireSession.mockImplementation(() => (mocks.signedIn.value = false));
});

describe("withFeedback", () => {
  it("returns the result and reports success only when asked", async () => {
    await expect(withFeedback(Promise.resolve(1), "toast.friendsError")).resolves.toBe(1);
    expect(mocks.showSuccess).not.toHaveBeenCalled();

    await withFeedback(Promise.resolve(1), "toast.saveGiftError", "toast.giftAdded");
    expect(mocks.showSuccess).toHaveBeenCalledExactlyOnceWith("Gift idea added");
    expect(mocks.showError).not.toHaveBeenCalled();
  });

  it("reports a failure and rethrows it", async () => {
    const error = new HttpError(500);

    await expect(withFeedback(Promise.reject(error), "toast.friendsError")).rejects.toBe(error);

    expect(mocks.showError).toHaveBeenCalledExactlyOnceWith("Could not load friends.");
    expect(mocks.expireSession).not.toHaveBeenCalled();
  });

  it.each([
    [429, 30, "Too many attempts. Please try again in 30 s."],
    [429, 61, "Too many attempts. Please try again in 2 min."],
    [429, 3600, "Too many attempts. Please try again in 1 h."],
    [429, 3601, "Too many attempts. Please try again in 2 h."],
    [429, undefined, "Too many attempts. Please try again later."],
    [503, 5, "The service is busy. Please try again in 5 s."],
    [503, undefined, "The service is busy. Please try again in a moment."],
  ])(
    "explains %i with a wait of %s s instead of the error of the operation",
    async (status, wait, message) => {
      const error = new HttpError(status, undefined, wait);

      await expect(withFeedback(Promise.reject(error), "toast.friendsError")).rejects.toBe(error);

      expect(mocks.showError).toHaveBeenCalledExactlyOnceWith(message);
      expect(mocks.expireSession).not.toHaveBeenCalled();
    },
  );

  it("stays silent about a cancelled request and rethrows it", async () => {
    const error = new DOMException("", "AbortError");

    await expect(withFeedback(Promise.reject(error), "toast.friendsError")).rejects.toBe(error);

    expect(mocks.showError).not.toHaveBeenCalled();
    expect(mocks.expireSession).not.toHaveBeenCalled();
  });

  it("reports an expired session for every parallel request", async () => {
    const results = await Promise.allSettled([
      withFeedback(Promise.reject(new HttpError(401)), "toast.friendsError"),
      withFeedback(Promise.reject(new HttpError(401)), "toast.historyError"),
    ]);

    expect(results.map((result) => result.status)).toEqual(["rejected", "rejected"]);
    expect(mocks.expireSession).toHaveBeenCalledTimes(2);
    expect(mocks.showError.mock.calls).toEqual([
      ["Your session has expired. Please sign in again."],
      ["Your session has expired. Please sign in again."],
    ]);
  });

  it("treats 401 while signing in as a failed sign in", async () => {
    mocks.signedIn.value = false;

    await expect(
      withFeedback(Promise.reject(new HttpError(401)), "toast.signInError"),
    ).rejects.toBeInstanceOf(HttpError);

    expect(mocks.expireSession).not.toHaveBeenCalled();
    expect(mocks.showError).toHaveBeenCalledExactlyOnceWith("Could not sign in. Please try again.");
  });
});

describe("signOutAndRevoke", () => {
  it("asks the server to end the login before the local session goes", async () => {
    const order: string[] = [];
    const logout = vi.spyOn(api, "logout").mockImplementation(async () => {
      order.push("logout");
    });
    mocks.signOut.mockImplementation(() => order.push("signOut"));

    signOutAndRevoke();

    expect(logout).toHaveBeenCalledTimes(1);
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(order).toEqual(["logout", "signOut"]);
  });

  it("signs out locally even when the server cannot be reached", async () => {
    vi.spyOn(api, "logout").mockRejectedValue(new Error("offline"));

    signOutAndRevoke();
    await Promise.resolve();

    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(mocks.showError).not.toHaveBeenCalled();
  });
});
