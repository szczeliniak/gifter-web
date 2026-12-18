import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import WishlistItemCard from "./WishlistItemCard.vue";

const suggestion = {
  id: "1",
  name: "Workshop",
  description: "",
  kind: "SUGGESTION" as const,
  reserved: false,
  capabilities: [],
};

const buttons = (changes = {}) =>
  mount(WishlistItemCard, { props: { busy: false, item: { ...suggestion, ...changes } } })
    .findAll("button")
    .map((button) => button.attributes("aria-label") ?? button.text());

describe("WishlistItemCard", () => {
  it.each([
    [["CAN_RESERVE"], ["Reserve gift"]],
    [["CAN_EDIT"], ["Edit Workshop"]],
    [["CAN_DELETE"], ["Delete Workshop"]],
    [
      ["CAN_EDIT", "CAN_DELETE", "CAN_RESERVE"],
      ["Reserve gift", "Edit Workshop", "Delete Workshop"],
    ],
    [[], []],
  ])("offers exactly what %j allows", (capabilities, expected) => {
    expect(buttons({ capabilities })).toEqual(expected);
  });

  it("shows availability when the item says whether it is reserved", () => {
    const badge = (item: typeof suggestion | Omit<typeof suggestion, "reserved">) =>
      mount(WishlistItemCard, { props: { busy: false, item } }).find("span.rounded-\\[20px\\]");
    const mine = {
      id: "1",
      name: "Workshop",
      description: "",
      kind: "SUGGESTION" as const,
      capabilities: [],
    };

    expect(badge(suggestion).text()).toBe("Available");
    expect(badge(suggestion).classes()).toContain("bg-sage");
    expect(badge({ ...suggestion, reserved: true }).text()).toBe("Reserved");
    expect(badge({ ...suggestion, reserved: true }).classes()).toContain("bg-secondary");
    expect(badge(mine).exists()).toBe(false);
  });
});
