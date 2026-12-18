import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../lib/gifter";
import { flushValidation } from "../lib/validation/testing";
import ResetPasswordView from "./ResetPasswordView.vue";

const mocks = vi.hoisted(() => ({
  query: {} as { token?: string },
  resetPassword: vi.fn().mockResolvedValue(undefined),
  signOut: vi.fn(),
  withFeedback: vi.fn(<T>(request: Promise<T>) => request),
}));
vi.mock("vue-router", async (original) => ({
  ...(await original<typeof import("vue-router")>()),
  useRoute: () => ({ query: mocks.query }),
}));
vi.mock("../composables/useSession", () => ({
  useSession: () => ({ signOut: mocks.signOut }),
}));
vi.mock("../services/api", () => ({
  api: { resetPassword: mocks.resetPassword },
  withFeedback: mocks.withFeedback,
}));

const open = () => mount(ResetPasswordView, { global: { stubs: { RouterLink: true } } });
async function submitPassword() {
  const view = open();
  await view.get('input[type="password"]').setValue("long-enough");
  await view.get("form").trigger("submit");
  await flushValidation();
  return view;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.query = { token: "abc" };
});

describe("ResetPasswordView", () => {
  it("requires a password of at least 8 characters", () => {
    expect(open().get('input[type="password"]').attributes("minlength")).toBe("8");
  });

  it("sets the new password and ends a running session", async () => {
    const view = await submitPassword();

    expect(mocks.resetPassword).toHaveBeenCalledExactlyOnceWith("abc", "long-enough");
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(view.get("h1").text()).toBe("Password changed.");
    expect(view.find("form").exists()).toBe(false);
  });

  it.each([400, 404, 410])("says that the link does not work on %s", async (status) => {
    mocks.resetPassword.mockRejectedValueOnce(new HttpError(status));

    const view = await submitPassword();

    expect(view.get("h1").text()).toBe("This link does not work.");
    expect(view.find("form").exists()).toBe(false);
    expect(mocks.resetPassword).toHaveBeenCalledTimes(1);
    expect(mocks.signOut).not.toHaveBeenCalled();
  });

  it("asks the backend nothing without a token", () => {
    mocks.query = {};

    const view = open();

    expect(view.get("h1").text()).toBe("This link does not work.");
    expect(view.find("form").exists()).toBe(false);
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });

  it("keeps the form when the request fails", async () => {
    mocks.resetPassword.mockRejectedValueOnce(new HttpError(500));

    const view = await submitPassword();

    expect(view.find("form").exists()).toBe(true);
    expect(mocks.signOut).not.toHaveBeenCalled();
    expect(mocks.withFeedback).toHaveBeenCalledExactlyOnceWith(
      expect.any(Promise),
      "toast.resetPasswordError",
      undefined,
    );
  });

  it("marks a password that is too short and changes nothing", async () => {
    const view = open();
    await view.get('input[type="password"]').setValue("short");

    await view.get("form").trigger("submit");
    await flushValidation();

    expect(view.findAll('[role="alert"]').map((alert) => alert.text())).toEqual([
      "Use at least 8 characters.",
    ]);
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });
});
