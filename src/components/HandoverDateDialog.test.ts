import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { appToday, maxDate } from "../lib/gifter";
import { flushValidation } from "../lib/validation/testing";
import HandoverDateDialog from "./HandoverDateDialog.vue";

const open = (initialDate?: string) =>
  mount(HandoverDateDialog, {
    props: {
      title: "Title",
      description: "Description",
      cancelLabel: "Cancel",
      submitLabel: "Save",
      busy: false,
      ...(initialDate && { initialDate }),
    },
    global: { stubs: { teleport: true } },
  });

describe("HandoverDateDialog", () => {
  it("shows its own message for a date out of range", async () => {
    const dialog = open();

    expect(dialog.get("form").attributes()).toHaveProperty("novalidate");
    await dialog.get("input").setValue("2000-01-01");
    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.get('[role="alert"]').text()).toContain("six calendar months");
    expect(dialog.emitted("submit")).toBeUndefined();
  });

  it("submits a valid date", async () => {
    const dialog = open();

    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.emitted("submit")).toEqual([[appToday()]]);
  });

  it("starts at the current date of the reservation", () => {
    const later = maxDate(appToday());

    expect(open(later).get("input").element.value).toBe(later);
  });

  it("starts at today when the current date has passed", async () => {
    const dialog = open("2000-01-01");

    expect(dialog.get("input").element.value).toBe(appToday());
    await dialog.get("form").trigger("submit");
    await flushValidation();
    expect(dialog.emitted("submit")).toEqual([[appToday()]]);
  });
});
