import { flushPromises } from "@vue/test-utils";
import { effectScope } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../lib/gifter";
import { useProfilePage } from "./useProfilePage";

const mocks = vi.hoisted(() => ({
  api: {
    getUser: vi.fn(),
    updateUser: vi.fn().mockResolvedValue(undefined),
    changePassword: vi.fn().mockResolvedValue(undefined),
    deleteAccount: vi.fn().mockResolvedValue(undefined),
  },
  updateUser: vi.fn(),
  signOut: vi.fn(),
  showSuccess: vi.fn(),
  withFeedback: vi.fn(<T>(request: Promise<T>) => request),
}));
vi.mock("./useSession", () => ({
  useSession: () => ({
    currentUser: { value: { id: "me" } },
    updateUser: mocks.updateUser,
    signOut: mocks.signOut,
  }),
}));
vi.mock("../lib/toast", () => ({ showSuccess: mocks.showSuccess }));
vi.mock("../services/api", () => ({ api: mocks.api, withFeedback: mocks.withFeedback }));

const profile = { id: "me", name: "Alex Morgan", color: "BLUE", bio: "Likes plants" };

async function open() {
  const page = effectScope().run(() => useProfilePage())!;
  await flushPromises();
  return page;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.api.getUser.mockResolvedValue(profile);
});

describe("useProfilePage", () => {
  it("loads the own profile and hands it to the session", async () => {
    const page = await open();

    expect(page.profile.value).toEqual(profile);
    expect(mocks.api.getUser).toHaveBeenCalledExactlyOnceWith("me", expect.any(AbortSignal));
    expect(mocks.updateUser).toHaveBeenCalledExactlyOnceWith(profile);
  });

  it("saves the profile, loads it again and closes the dialog", async () => {
    const page = await open();
    const input = { name: "Alex", color: "SAGE" as const, bio: "" };
    page.modal.value = "edit";

    await page.save(input);

    expect(mocks.api.updateUser).toHaveBeenCalledExactlyOnceWith("me", input);
    expect(mocks.api.getUser).toHaveBeenCalledTimes(2);
    expect(page.modal.value).toBeNull();
  });

  it("ends the session once the password is changed", async () => {
    const page = await open();

    await page.changePassword("old password", "new password");

    expect(mocks.api.changePassword).toHaveBeenCalledExactlyOnceWith(
      "me",
      "old password",
      "new password",
    );
    expect(mocks.showSuccess).toHaveBeenCalledTimes(1);
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
  });

  it("keeps the session on a wrong password, until the dialog is opened again", async () => {
    mocks.api.deleteAccount.mockRejectedValueOnce(new HttpError(400, "WRONG_PASSWORD"));
    const page = await open();

    await page.deleteAccount("wrong");

    expect(mocks.api.deleteAccount).toHaveBeenCalledExactlyOnceWith("me", "wrong");
    expect(page.wrongPassword.value).toBe(true);
    expect(mocks.signOut).not.toHaveBeenCalled();
    expect(mocks.showSuccess).not.toHaveBeenCalled();

    page.openWithPassword("delete");

    expect(page.wrongPassword.value).toBe(false);
    expect(page.modal.value).toBe("delete");
  });

  it("reports a 400 without the code as a failure, not as a wrong password", async () => {
    mocks.api.deleteAccount.mockRejectedValueOnce(new HttpError(400));
    const page = await open();

    await page.deleteAccount("any password");

    expect(page.wrongPassword.value).toBe(false);
    expect(mocks.signOut).not.toHaveBeenCalled();
    expect(mocks.showSuccess).not.toHaveBeenCalled();
    expect(mocks.withFeedback.mock.calls.map((call) => call.slice(1))).toContainEqual([
      "toast.deleteAccountError",
      undefined,
    ]);
  });
});
