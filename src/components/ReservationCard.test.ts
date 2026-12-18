import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import ReservationCard from "./ReservationCard.vue";

const reservation = {
  id: "r1",
  wishlistItemId: "i1",
  name: "Mug",
  description: "",
  date: "2026-06-10",
  status: "ACTIVE" as const,
  capabilities: [],
  recipient: { name: "Emma Wilson", color: "SAGE" as const },
};

const open = (changes = {}) =>
  mount(ReservationCard, {
    props: { busy: false, reservation: { ...reservation, ...changes } },
  });
const buttons = (card: ReturnType<typeof open>) =>
  card.findAll("button").map((button) => button.text());

describe("ReservationCard", () => {
  it.each([
    [["CAN_CANCEL"], ["Cancel reservation"]],
    [["CAN_CHANGE_DATE"], ["Change date"]],
    [["CAN_CONFIRM"], ["Confirm handover"]],
    [[], []],
  ])("offers exactly what %j allows", (capabilities, expected) => {
    expect(buttons(open({ capabilities }))).toEqual(expected);
  });

  it("reports the chosen action", async () => {
    const card = open({ capabilities: ["CAN_CANCEL", "CAN_CHANGE_DATE", "CAN_CONFIRM"] });

    for (const button of card.findAll("button")) await button.trigger("click");

    expect(Object.keys(card.emitted())).toEqual(
      expect.arrayContaining(["cancel", "changeDate", "confirm"]),
    );
  });

  it("shows the status it was given, whatever the date", () => {
    expect(open({ status: "EXPIRED", date: "2099-01-01" }).text()).toContain("Expired");
  });
});
