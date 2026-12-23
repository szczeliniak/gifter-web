import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import FriendRow from "./FriendRow.vue";

describe("FriendRow", () => {
  it("links to the friend's wishlist and shows the email and the bio", () => {
    const row = mount(FriendRow, {
      props: {
        friend: {
          id: "u2",
          name: "Mia Kowal",
          email: "mia.kowal@example.com",
          color: "SAGE",
          bio: "Loves tea",
          capabilities: [],
        },
      },
      global: {
        stubs: {
          RouterLink: { props: ["to"], template: '<a :data-to="JSON.stringify(to)"><slot /></a>' },
        },
      },
    });

    expect(JSON.parse(row.get("a").attributes("data-to") ?? "null")).toEqual({
      name: "user-wishlist",
      params: { userId: "u2" },
    });
    expect(row.text()).toContain("Mia Kowal");
    expect(row.text()).toContain("mia.kowal@example.com");
    expect(row.text()).toContain("Loves tea");
  });

  it("puts the actions next to the link, not inside it", () => {
    const row = mount(FriendRow, {
      props: {
        friend: {
          id: "u2",
          name: "Mia Kowal",
          email: "mia.kowal@example.com",
          color: "SAGE",
          bio: "",
          capabilities: [],
        },
      },
      slots: { actions: "<button>Remove</button>" },
      global: { stubs: { RouterLink: { template: "<a><slot /></a>" } } },
    });

    expect(row.find("a button").exists()).toBe(false);
    expect(row.get("button").text()).toBe("Remove");
  });
});
