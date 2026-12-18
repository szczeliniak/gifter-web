import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import ConfirmDialog from "./ConfirmDialog.vue";

const open = (props: { danger?: boolean; busy?: boolean } = {}) =>
  mount(ConfirmDialog, {
    props: {
      title: "Title",
      description: "Description",
      cancelLabel: "Back",
      confirmLabel: "Yes",
      busy: false,
      ...props,
    },
    global: { stubs: { teleport: true } },
  });

const confirmButton = (dialog: ReturnType<typeof open>) =>
  dialog.findAll("button").find((button) => button.text() === "Yes")!;

describe("ConfirmDialog", () => {
  it("styles the confirm button as destructive only when asked to", () => {
    expect(confirmButton(open({ danger: true })).classes()).toContain("bg-destructive");
    expect(confirmButton(open()).classes()).not.toContain("bg-destructive");
  });

  it("emits confirm and close from its buttons", async () => {
    const dialog = open();

    await confirmButton(dialog).trigger("click");
    await dialog
      .findAll("button")
      .find((button) => button.text() === "Back")!
      .trigger("click");

    expect(dialog.emitted("confirm")).toHaveLength(1);
    expect(dialog.emitted("close")).toHaveLength(1);
  });

  it("marks only the confirm button as saving while busy", () => {
    const dialog = open({ busy: true });

    expect(confirmButton(dialog).attributes("aria-busy")).toBe("true");
    expect(dialog.findAll('[aria-busy="true"]')).toHaveLength(1);
  });
});
