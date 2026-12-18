import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { Gift } from "../lib/gifter";
import GiftCard from "./GiftCard.vue";

const gift: Gift = {
  id: "g1",
  direction: "GIVEN",
  otherPersonName: "Mia Kowal",
  name: "Book",
  description: "A novel",
  date: "2026-03-05",
};

describe("GiftCard", () => {
  it("shows a given gift with the recipient and the formatted date", () => {
    const card = mount(GiftCard, { props: { gift } });

    expect(card.get("h3").text()).toBe("Book");
    expect(card.text()).toContain("A novel");
    expect(card.text()).toContain("To:");
    expect(card.get("strong").text()).toBe("Mia Kowal");
    expect(card.text()).toContain("Mar 5, 2026");
  });

  it("shows a received gift with the giver", () => {
    const card = mount(GiftCard, { props: { gift: { ...gift, direction: "RECEIVED" } } });

    expect(card.text()).toContain("From:");
    expect(card.text()).not.toContain("To:");
  });

  it("names a deleted account when there is nobody to name", () => {
    const card = mount(GiftCard, { props: { gift: { ...gift, otherPersonName: "" } } });

    expect(card.get("strong").text()).toBe("Deleted account");
  });
});
