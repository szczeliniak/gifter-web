import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../lib/gifter";
import { flushValidation } from "../lib/validation/testing";
import RegisterView from "./RegisterView.vue";
import TextLink from "../components/TextLink.vue";

const mocks = vi.hoisted(() => ({
  register: vi.fn().mockResolvedValue(undefined),
  withFeedback: vi.fn(<T>(request: Promise<T>) => request),
}));
vi.mock("../services/api", () => ({
  api: { register: mocks.register },
  withFeedback: mocks.withFeedback,
}));

async function submitForm(name = " Jane Doe ") {
  const view = mount(RegisterView, { global: { stubs: { RouterLink: true } } });
  await view.get('input[autocomplete="name"]').setValue(name);
  await view.get('input[type="email"]').setValue("jane@example.com");
  await view.get('input[type="password"]').setValue("long-enough");
  await view.get("form").trigger("submit");
  await flushValidation();
  return view;
}
const links = (view: Awaited<ReturnType<typeof submitForm>>) =>
  view.findAllComponents(TextLink).map((item) => item.props("to"));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.register.mockResolvedValue(undefined);
});

describe("RegisterView", () => {
  it("registers and asks to check the mail", async () => {
    const view = await submitForm();

    expect(mocks.register).toHaveBeenCalledExactlyOnceWith({
      name: "Jane Doe",
      email: "jane@example.com",
      password: "long-enough",
    });
    expect(view.find("form").exists()).toBe(false);
    expect(view.text()).toContain("jane@example.com");
    expect(links(view)).toEqual([{ name: "sign-in" }]);
  });

  it("marks every field left empty or wrong and sends nothing", async () => {
    const view = mount(RegisterView, { global: { stubs: { RouterLink: true } } });
    await view.get('input[type="email"]').setValue("jane");
    await view.get('input[type="password"]').setValue("short");

    await view.get("form").trigger("submit");
    await flushValidation();

    expect(view.findAll('[role="alert"]').map((alert) => alert.text())).toEqual([
      "Enter your name.",
      "Enter a valid email address.",
      "Use at least 8 characters.",
    ]);
    expect(view.get("form").attributes("novalidate")).toBeDefined();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("rejects a name made of spaces", async () => {
    const view = await submitForm("   ");

    expect(view.get('[role="alert"]').text()).toBe("Enter your name.");
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("keeps the form when the registration fails", async () => {
    mocks.register.mockRejectedValue(new Error("offline"));

    const view = await submitForm();

    expect(view.find("form").exists()).toBe(true);
    expect(mocks.withFeedback).toHaveBeenCalledExactlyOnceWith(
      expect.any(Promise),
      "toast.registerError",
      undefined,
    );
  });

  it("says that the address already has an account", async () => {
    mocks.register.mockRejectedValue(new HttpError(409));

    const view = await submitForm();

    expect(view.get('[role="alert"]').text()).toBe("An account with this email already exists.");
    expect(view.find("form").exists()).toBe(true);
    expect(mocks.register).toHaveBeenCalledTimes(1);
  });

  it("marks the field the message is about", async () => {
    mocks.register.mockRejectedValue(new HttpError(409));

    const view = await submitForm();

    expect(view.get('input[type="email"]').attributes("aria-invalid")).toBe("true");
    expect(view.get('input[autocomplete="name"]').attributes("aria-invalid")).toBeUndefined();
    expect(mocks.register).toHaveBeenCalledTimes(1);
  });
});
