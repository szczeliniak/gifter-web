import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { flushValidation } from "../lib/validation/testing";
import ForgotPasswordView from "./ForgotPasswordView.vue";

const mocks = vi.hoisted(() => ({
  requestPasswordReset: vi.fn(),
  withFeedback: vi.fn(<T>(request: Promise<T>) => request),
}));
vi.mock("../services/api", () => ({
  api: { requestPasswordReset: mocks.requestPasswordReset },
  withFeedback: mocks.withFeedback,
}));

async function submitAddress() {
  const view = mount(ForgotPasswordView, { global: { stubs: { RouterLink: true } } });
  await view.get('input[type="email"]').setValue("jane@example.com");
  await view.get("form").trigger("submit");
  await flushValidation();
  return view;
}

beforeEach(() => vi.clearAllMocks());

describe("ForgotPasswordView", () => {
  it("asks for the link and then to check the mail", async () => {
    const view = await submitAddress();

    expect(mocks.requestPasswordReset).toHaveBeenCalledExactlyOnceWith("jane@example.com");
    expect(view.find("form").exists()).toBe(false);
    expect(view.text()).toContain("jane@example.com");
  });

  it("keeps the form when the request fails", async () => {
    mocks.requestPasswordReset.mockRejectedValueOnce(new Error("offline"));

    const view = await submitAddress();

    expect(view.find("form").exists()).toBe(true);
    expect(mocks.withFeedback).toHaveBeenCalledExactlyOnceWith(
      expect.any(Promise),
      "toast.forgotPasswordError",
      undefined,
    );
  });

  it("marks a malformed address and asks for nothing", async () => {
    const view = mount(ForgotPasswordView, { global: { stubs: { RouterLink: true } } });
    await view.get('input[type="email"]').setValue("jane");

    await view.get("form").trigger("submit");
    await flushValidation();

    expect(view.findAll('[role="alert"]').map((alert) => alert.text())).toEqual([
      "Enter a valid email address.",
    ]);
    expect(mocks.requestPasswordReset).not.toHaveBeenCalled();
  });
});
