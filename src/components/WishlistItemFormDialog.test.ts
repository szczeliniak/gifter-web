import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { flushValidation } from "../lib/validation/testing";
import WishlistItemFormDialog from "./WishlistItemFormDialog.vue";

const open = () =>
  mount(WishlistItemFormDialog, {
    props: { kind: "WISH", busy: false },
    global: { stubs: { teleport: true } },
  });

describe("WishlistItemFormDialog", () => {
  it("is named by its visible title", () => {
    const dialog = open();

    const titleId = dialog.get("dialog").attributes("aria-labelledby");
    expect(dialog.get(`[id="${titleId}"]`).text()).toBe("Add to your wishlist");
  });

  it("limits the length of both fields", () => {
    const dialog = open();

    expect(dialog.get("input").attributes("maxlength")).toBe("100");
    expect(dialog.get("textarea").attributes("maxlength")).toBe("500");
  });

  it("rejects a name made of spaces", async () => {
    const dialog = open();

    await dialog.get("input").setValue("   ");
    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.get('[role="alert"]').text()).toBe("Enter a gift name.");
    expect(dialog.emitted("submit")).toBeUndefined();
  });

  it("submits trimmed fields once the name is filled in", async () => {
    const dialog = open();
    await dialog.get("form").trigger("submit");
    await flushValidation();

    await dialog.get("input").setValue("  Plant ");
    await dialog.get("textarea").setValue(" Small ");
    await dialog.get("form").trigger("submit");
    await flushValidation();

    expect(dialog.find('[role="alert"]').exists()).toBe(false);
    expect(dialog.emitted("submit")).toEqual([[{ name: "Plant", description: "Small" }]]);
  });
});
