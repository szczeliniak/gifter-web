import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { flushValidation } from "../lib/validation/testing";
import DeleteAccountDialog from "./DeleteAccountDialog.vue";

const open = (wrongPassword = false) =>
  mount(DeleteAccountDialog, {
    props: { busy: false, wrongPassword },
    global: { stubs: { teleport: true } },
  });

describe("DeleteAccountDialog", () => {
  it("submits the password with a button marked as destructive", async () => {
    const dialog = open();
    expect(dialog.get('button[type="submit"]').classes()).toContain("bg-destructive");

    await dialog.get("input").setValue("my-password");
    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.emitted("submit")).toEqual([["my-password"]]);
  });

  it("says at the field that the password is wrong", () => {
    expect(open(true).get('[role="alert"]').text()).toBe("This password is not correct.");
  });

  it("deletes nothing without a password", async () => {
    const dialog = open();

    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.get('[role="alert"]').text()).toBe("Fill in this field.");
    expect(dialog.emitted("submit")).toBeUndefined();
  });
});
