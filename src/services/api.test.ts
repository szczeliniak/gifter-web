import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../lib/gifter";
import { withFeedback } from "./api";

const mocks = vi.hoisted(() => ({
  signedIn: { value: true },
  expireSession: vi.fn(),
  showSuccess: vi.fn(),
  showError: vi.fn(),
}));
vi.mock("../composables/useSession", () => ({
  useSession: () => ({
    signedIn: mocks.signedIn,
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
