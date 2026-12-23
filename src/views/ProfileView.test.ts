import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSession } from "../composables/useSession";
import { HttpError } from "../lib/gifter";
import { flushValidation } from "../lib/validation/testing";
import ProfileView from "./ProfileView.vue";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  updateUser: vi.fn(),
  changePassword: vi.fn().mockResolvedValue(undefined),
  deleteAccount: vi.fn().mockResolvedValue(undefined),
  showSuccess: vi.fn(),
  withFeedback: vi.fn(<T>(request: Promise<T>) => request),
}));
vi.mock("../lib/toast", async (original) => ({
  ...(await original<typeof import("../lib/toast")>()),
  showSuccess: mocks.showSuccess,
}));
vi.mock("../services/api", () => ({
  api: {
    getUser: mocks.getUser,
    updateUser: mocks.updateUser,
    changePassword: mocks.changePassword,
    deleteAccount: mocks.deleteAccount,
  },
  withFeedback: mocks.withFeedback,
}));

const { currentUser, startSession, signOut } = useSession();
const stored = { id: "me", name: "Alex Kim", color: "PEACH" as const };
const profile = { id: "me", name: "Alex Morgan", color: "BLUE" as const, bio: "Likes plants" };

const openProfile = async () => {
  const view = mount(ProfileView, { global: { stubs: { teleport: true } } });
  await flushPromises();
  return view;
};

beforeEach(() => {
  vi.clearAllMocks();
  startSession("token", stored);
});
afterEach(() => signOut());

describe("ProfileView", () => {
  it("shows the loaded profile and stores its name and color", async () => {
    mocks.getUser.mockResolvedValue(profile);

    const view = await openProfile();

    expect(mocks.getUser).toHaveBeenCalledExactlyOnceWith("me", expect.any(AbortSignal));
    expect(view.get("h2").text()).toBe("Alex Morgan");
    expect(view.text()).toContain("Likes plants");
    expect(currentUser.value).toEqual({ id: "me", name: "Alex Morgan", color: "BLUE" });
  });

  it("says that there is no description yet", async () => {
    mocks.getUser.mockResolvedValue({ ...profile, bio: "" });

    const view = await openProfile();

    expect(view.text()).toContain("You have not added a description yet.");
    expect(mocks.getUser).toHaveBeenCalledTimes(1);
  });

  it("keeps the stored user when loading fails and can try again", async () => {
    mocks.getUser.mockRejectedValueOnce(new Error("offline")).mockResolvedValue(profile);
    const view = await openProfile();
    expect(view.find("h2").exists()).toBe(false);
    expect(currentUser.value).toEqual(stored);
    expect(mocks.withFeedback).toHaveBeenCalledExactlyOnceWith(
      expect.any(Promise),
      "toast.profileError",
    );

    await view.get("button").trigger("click");
    await flushPromises();

    expect(view.get("h2").text()).toBe("Alex Morgan");
    expect(mocks.getUser).toHaveBeenCalledTimes(2);
  });

  const submitName = async (view: Awaited<ReturnType<typeof openProfile>>, name: string) => {
    await view.get("header button").trigger("click");
    await view.get('dialog input[autocomplete="name"]').setValue(name);
    await view.get("dialog form").trigger("submit");
    await flushValidation();
  };

  it("saves the changes, loads the profile again and stores the new name", async () => {
    mocks.getUser
      .mockResolvedValueOnce(profile)
      .mockResolvedValue({ ...profile, name: "Alex Kim-Lee" });
    const view = await openProfile();

    await submitName(view, "Alex Kim-Lee");

    expect(mocks.updateUser).toHaveBeenCalledExactlyOnceWith("me", {
      name: "Alex Kim-Lee",
      color: "BLUE",
      bio: "Likes plants",
    });
    expect(mocks.getUser).toHaveBeenCalledTimes(2);
    expect(view.find("dialog").exists()).toBe(false);
    expect(view.get("h2").text()).toBe("Alex Kim-Lee");
    expect(currentUser.value?.name).toBe("Alex Kim-Lee");
    expect(mocks.withFeedback.mock.calls.map((call) => call.slice(1))).toContainEqual([
      "toast.profileSaveError",
      "toast.profileSaved",
    ]);
  });

  it("keeps the dialog and the stored user when saving fails", async () => {
    mocks.getUser.mockResolvedValue(profile);
    mocks.updateUser.mockRejectedValueOnce(new Error("offline"));
    const view = await openProfile();

    await submitName(view, "Someone Else");

    expect(view.find("dialog").exists()).toBe(true);
    expect(mocks.updateUser).toHaveBeenCalledTimes(1);
    expect(mocks.getUser).toHaveBeenCalledTimes(1);
    expect(currentUser.value?.name).toBe("Alex Morgan");
  });
});

describe("ProfileView password change", () => {
  const submitPassword = async () => {
    mocks.getUser.mockResolvedValue(profile);
    const view = await openProfile();
    await view
      .findAll("header button")
      .find((button) => button.text() === "Change password")!
      .trigger("click");
    await view.get('input[autocomplete="current-password"]').setValue("old-password");
    await view.get('input[autocomplete="new-password"]').setValue("new-password");
    await view.get("dialog form").trigger("submit");
    await flushValidation();
    return view;
  };

  it("changes it and ends the session", async () => {
    await submitPassword();

    expect(mocks.changePassword).toHaveBeenCalledExactlyOnceWith(
      "me",
      "old-password",
      "new-password",
    );
    expect(mocks.showSuccess).toHaveBeenCalledExactlyOnceWith(
      "Password changed. Sign in with the new one.",
    );
    expect(currentUser.value).toBeNull();
  });

  it("keeps the dialog and the session when the current password is wrong", async () => {
    mocks.changePassword.mockRejectedValueOnce(new HttpError(400, "WRONG_PASSWORD"));

    const view = await submitPassword();

    expect(view.get('[role="alert"]').text()).toBe("This password is not correct.");
    expect(currentUser.value).not.toBeNull();
    expect(mocks.showSuccess).not.toHaveBeenCalled();
    expect(mocks.changePassword).toHaveBeenCalledTimes(1);
  });

  it("reports a 400 without the code like any other failure", async () => {
    mocks.changePassword.mockRejectedValueOnce(new HttpError(400));

    const view = await submitPassword();

    expect(view.find('[role="alert"]').exists()).toBe(false);
    expect(currentUser.value).not.toBeNull();
    expect(mocks.withFeedback.mock.calls.map((call) => call.slice(1))).toContainEqual([
      "toast.changePasswordError",
      undefined,
    ]);
  });

  it("reports any other failure and stays signed in", async () => {
    mocks.changePassword.mockRejectedValueOnce(new HttpError(500));

    const view = await submitPassword();

    expect(view.find("dialog").exists()).toBe(true);
    expect(view.find('[role="alert"]').exists()).toBe(false);
    expect(currentUser.value).not.toBeNull();
    expect(mocks.withFeedback.mock.calls.map((call) => call.slice(1))).toContainEqual([
      "toast.changePasswordError",
      undefined,
    ]);
  });
});

describe("ProfileView account deletion", () => {
  const submitDeletion = async () => {
    mocks.getUser.mockResolvedValue(profile);
    const view = await openProfile();
    await view
      .findAll("button")
      .find((button) => button.text() === "Delete account")!
      .trigger("click");
    expect(mocks.deleteAccount).not.toHaveBeenCalled();
    await view.get('dialog input[type="password"]').setValue("my-password");
    await view.get("dialog form").trigger("submit");
    await flushValidation();
    return view;
  };

  it("deletes the account once confirmed with the password and ends the session", async () => {
    await submitDeletion();

    expect(mocks.deleteAccount).toHaveBeenCalledExactlyOnceWith("me", "my-password");
    expect(mocks.changePassword).not.toHaveBeenCalled();
    expect(mocks.showSuccess).toHaveBeenCalledExactlyOnceWith("Your account has been deleted.");
    expect(currentUser.value).toBeNull();
  });

  it("keeps the account and the session when the password is wrong", async () => {
    mocks.deleteAccount.mockRejectedValueOnce(new HttpError(400, "WRONG_PASSWORD"));

    const view = await submitDeletion();

    expect(view.get('[role="alert"]').text()).toBe("This password is not correct.");
    expect(currentUser.value).not.toBeNull();
    expect(mocks.showSuccess).not.toHaveBeenCalled();
    expect(mocks.deleteAccount).toHaveBeenCalledTimes(1);
  });
});
