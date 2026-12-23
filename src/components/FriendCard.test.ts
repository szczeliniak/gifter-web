import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AppIcon from "./AppIcon.vue";
import FriendCard from "./FriendCard.vue";

const friend = {
  id: "u1",
  name: "Mia Kowal",
  email: "mia.kowal@example.com",
  color: "SAGE",
  bio: "Loves plants, tea",
  wishCount: 3,
};
const mountCard = (id = friend.id) =>
  mount(FriendCard, {
    props: { friend: { ...friend, id } } as never,
    global: {
      stubs: {
        RouterLink: { props: ["to"], template: '<a :data-to="JSON.stringify(to)"><slot /></a>' },
      },
    },
  });

describe("FriendCard", () => {
  it("links to the friend's wishlist and shows the email and the whole bio", () => {
    const card = mountCard();

    expect(JSON.parse(card.attributes("data-to") ?? "null")).toEqual({
      name: "user-wishlist",
      params: { userId: "u1" },
    });
    expect(card.text()).toContain("mia.kowal@example.com");
    expect(card.text()).toContain("Loves plants, tea");
  });

  it("keeps the same doodle for the same friend", () => {
    const doodle = (id: string) => mountCard(id).getComponent(AppIcon).props("name");

    expect(doodle("u1")).toBe(doodle("u1"));
    expect(["flower", "cup", "star", "music"]).toContain(doodle("u1"));
  });
});
