import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { flushValidation } from "../lib/validation/testing";
import PasswordFormDialog from "./PasswordFormDialog.vue";

const open = () =>
  mount(PasswordFormDialog, {
    props: { busy: false, wrongPassword: false },
    global: { stubs: { teleport: true } },
  });

describe("PasswordFormDialog", () => {
  it("submits both passwords as typed", async () => {
    const dialog = open();

    await dialog.get('input[autocomplete="current-password"]').setValue(" old password ");
    await dialog.get('input[autocomplete="new-password"]').setValue("new-password");
    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.emitted("submit")).toEqual([[" old password ", "new-password"]]);
  });

  it("requires a new password of at least 8 characters", () => {
    const field = open().get('input[autocomplete="new-password"]');

    expect(field.attributes("minlength")).toBe("8");
  });

  it("says at the field that the current password is wrong, until it is changed", async () => {
    const dialog = open();
    // Looked up each time: the stubbed teleport renders the fields anew.
    const current = () => dialog.get('input[autocomplete="current-password"]');
    await current().setValue("wrong-password");

    await dialog.setProps({ wrongPassword: true });
    await flushValidation();
    expect(dialog.get('[role="alert"]').text()).toBe("This password is not correct.");
    expect(current().attributes("aria-invalid")).toBe("true");

    await current().setValue("another-password");
    await flushValidation();
    expect(dialog.find('[role="alert"]').exists()).toBe(false);
    expect(current().attributes("aria-invalid")).toBeUndefined();
  });

  it("marks an empty current password and a short new one", async () => {
    const dialog = open();
    await dialog.get('input[autocomplete="new-password"]').setValue("short");

    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.findAll('[role="alert"]').map((alert) => alert.text())).toEqual([
      "Fill in this field.",
      "Use at least 8 characters.",
    ]);
    expect(dialog.emitted("submit")).toBeUndefined();
  });

  it("moves focus to the first field to correct", async () => {
    const dialog = mount(PasswordFormDialog, {
      props: { busy: false, wrongPassword: false },
      attachTo: document.body,
      global: { stubs: { teleport: true } },
    });
    await dialog.get('input[autocomplete="current-password"]').setValue("old password");

    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(document.activeElement).toBe(dialog.get('input[autocomplete="new-password"]').element);
    dialog.unmount();
  });
});
