import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { flushValidation } from "../lib/validation/testing";
import type { Color } from "../lib/gifter";
import ProfileFormDialog from "./ProfileFormDialog.vue";

const profile = { id: "me", name: "Alex Morgan", color: "PEACH" as const, bio: "Likes plants" };
const open = () =>
  mount(ProfileFormDialog, {
    props: { profile, busy: false },
    global: { stubs: { teleport: true } },
  });

describe("ProfileFormDialog", () => {
  it("starts with the current profile and offers every color", () => {
    const dialog = open();

    expect(dialog.get<HTMLInputElement>('input[autocomplete="name"]').element.value).toBe(
      "Alex Morgan",
    );
    expect(dialog.get("textarea").element.value).toBe("Likes plants");
    expect(dialog.get<HTMLInputElement>("input:checked").element.value).toBe("PEACH");
    expect(
      dialog
        .findAll('input[type="radio"]')
        .map((radio) => radio.element.parentElement?.textContent?.trim()),
    ).toEqual(["Sage", "Peach", "Lavender", "Blue", "Pink", "Mint", "Yellow", "Coral"]);
  });

  it("rejects a name made of spaces", async () => {
    const dialog = open();

    await dialog.get('input[autocomplete="name"]').setValue("   ");
    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.get('[role="alert"]').text()).toBe("Enter your name.");
    expect(dialog.emitted("submit")).toBeUndefined();
  });

  it("submits trimmed values and the chosen color, also an emptied description", async () => {
    const dialog = open();

    await dialog.get('input[autocomplete="name"]').setValue("  Alex Kim ");
    await dialog.get('input[value="BLUE"]').setValue();
    await dialog.get("textarea").setValue("  ");
    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.emitted("submit")).toEqual([[{ name: "Alex Kim", color: "BLUE", bio: "" }]]);
  });

  it("sends a color it does not know back unchanged", async () => {
    const dialog = mount(ProfileFormDialog, {
      props: { profile: { ...profile, color: "TEAL" as Color }, busy: false },
      global: { stubs: { teleport: true } },
    });

    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.emitted("submit")).toEqual([
      [{ name: "Alex Morgan", color: "TEAL", bio: "Likes plants" }],
    ]);
  });
});
