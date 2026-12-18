import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { flushValidation } from "../lib/validation/testing";
import AddFriendDialog from "./AddFriendDialog.vue";

const open = (busy = false) =>
  mount(AddFriendDialog, { props: { busy }, global: { stubs: { teleport: true } } });

describe("AddFriendDialog", () => {
  it("submits the trimmed email address", async () => {
    const dialog = open();

    await dialog.get('input[type="email"]').setValue("  mia@example.com ");
    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.emitted("submit")).toEqual([["mia@example.com"]]);
  });

  it("asks to close from the cancel button without submitting", async () => {
    const dialog = open();

    await dialog.get('form button[type="button"]').trigger("click");

    expect(dialog.emitted("close")).toHaveLength(1);
    expect(dialog.emitted("submit")).toBeUndefined();
  });

  it("requires an email address and locks the form while sending", () => {
    const dialog = open(true);

    expect(dialog.get("input").attributes()).toHaveProperty("required");
    expect(dialog.findAll("form button").map((button) => button.attributes("disabled"))).toEqual([
      "",
      "",
    ]);
  });

  it("invites nobody without a proper address", async () => {
    const dialog = open();
    await dialog.get('input[type="email"]').setValue("mia");

    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.get('[role="alert"]').text()).toBe("Enter a valid email address.");
    expect(dialog.emitted("submit")).toBeUndefined();
  });
});
