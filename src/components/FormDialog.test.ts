import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import FormDialog from "./FormDialog.vue";

const open = (props = {}) =>
  mount(FormDialog, {
    props: {
      title: "Title",
      description: "Description",
      cancelLabel: "Cancel",
      submitLabel: "Save",
      busy: false,
      ...props,
    },
    global: { stubs: { teleport: true } },
  });

describe("FormDialog", () => {
  it("submits the form and closes from the cancel button", async () => {
    const dialog = open();

    await dialog.get("form").trigger("submit");
    await dialog.get('button[type="button"]').trigger("click");

    expect(dialog.emitted("submit")).toHaveLength(1);
    expect(dialog.emitted("close")).toHaveLength(1);
    expect(dialog.get("form").attributes()).toHaveProperty("novalidate");
  });

  it("locks while busy", () => {
    const dialog = open({ busy: true });

    expect(dialog.findAll("form button").map((b) => b.attributes("disabled"))).toEqual(["", ""]);
  });

  it("marks only the submit button as saving while busy", () => {
    const dialog = open({ busy: true });

    expect(dialog.get('button[type="submit"]').attributes("aria-busy")).toBe("true");
    expect(dialog.findAll('[aria-busy="true"]')).toHaveLength(1);
  });
});
