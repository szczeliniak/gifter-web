import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../lib/gifter";
import { flushValidation } from "../lib/validation/testing";
import SignInView from "./SignInView.vue";
import TextLink from "../components/TextLink.vue";

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  resendVerification: vi.fn(),
  startSession: vi.fn(() => true),
  showError: vi.fn(),
}));
vi.mock("../lib/toast", () => ({ showError: mocks.showError }));
vi.mock("../composables/useSession", () => ({
  useSession: () => ({ startSession: mocks.startSession }),
}));
vi.mock("../services/api", () => ({
  api: { login: mocks.login, resendVerification: mocks.resendVerification },
  withFeedback: <T>(request: Promise<T>) => request,
}));

const user = { id: "1", name: "Alex", color: "PEACH" };

async function submitCredentials() {
  const view = mount(SignInView, { global: { stubs: { RouterLink: true } } });
  await view.get('input[type="email"]').setValue("a@b.co");
  await view.get('input[type="password"]').setValue("secret");
  await view.get("form").trigger("submit");
  await flushValidation();
  return view;
}

describe("SignInView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.startSession.mockReturnValue(true);
  });

  it("signs in with the entered credentials", async () => {
    mocks.login.mockResolvedValue({ token: "t", user });
    await submitCredentials();

    expect(mocks.login).toHaveBeenCalledExactlyOnceWith("a@b.co", "secret");
    expect(mocks.startSession).toHaveBeenCalledExactlyOnceWith("t", user);
  });

  it("starts with empty fields", () => {
    const view = mount(SignInView, { global: { stubs: { RouterLink: true } } });

    expect(view.findAll("input").map((input) => input.element.value)).toEqual(["", ""]);
  });

  it("has a single top-level heading and a submit button", async () => {
    mocks.login.mockResolvedValue({ token: "t", user });
    const view = await submitCredentials();

    expect(view.findAll("h1")).toHaveLength(1);
    expect(view.get("form button").attributes("type")).toBe("submit");
  });

  it("does not start a session when the login fails", async () => {
    mocks.login.mockRejectedValue(new Error("unauthorized"));
    const view = await submitCredentials();

    expect(mocks.login).toHaveBeenCalledExactlyOnceWith("a@b.co", "secret");
    expect(mocks.startSession).not.toHaveBeenCalled();
    expect(view.get("button").attributes("disabled")).toBeUndefined();
  });

  it("reports a session that cannot be stored", async () => {
    mocks.login.mockResolvedValue({ token: "t", user });
    mocks.startSession.mockReturnValue(false);
    await submitCredentials();

    expect(mocks.startSession).toHaveBeenCalledExactlyOnceWith("t", user);
    expect(mocks.showError).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("could not be saved"),
    );
  });

  it("links to the password reset and to registration", () => {
    const view = mount(SignInView, { global: { stubs: { RouterLink: true } } });

    expect(view.findAllComponents(TextLink).map((link) => link.props("to"))).toEqual([
      { name: "forgot-password" },
      { name: "register" },
    ]);
  });

  it("offers to send the verification link again to an unverified account", async () => {
    mocks.login.mockRejectedValue(new HttpError(403));
    mocks.resendVerification.mockResolvedValue(undefined);
    const view = await submitCredentials();
    expect(view.get('[role="alert"]').text()).toContain("a@b.co");

    await view.get('button[type="button"]').trigger("click");
    await flushValidation();

    expect(mocks.resendVerification).toHaveBeenCalledExactlyOnceWith("a@b.co");
    expect(mocks.startSession).not.toHaveBeenCalled();
  });

  it("shows no verification notice for other failures", async () => {
    mocks.login.mockRejectedValue(new HttpError(401));
    const view = await submitCredentials();

    expect(view.find('[role="alert"]').exists()).toBe(false);
    expect(mocks.resendVerification).not.toHaveBeenCalled();
  });

  it("marks the fields left empty and does not sign in", async () => {
    const view = mount(SignInView, { global: { stubs: { RouterLink: true } } });

    await view.get("form").trigger("submit");
    await flushValidation();

    expect(view.findAll('[role="alert"]').map((alert) => alert.text())).toEqual([
      "Fill in this field.",
      "Fill in this field.",
    ]);
    expect(mocks.login).not.toHaveBeenCalled();
  });
});
