import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import WelcomeBanner from "./WelcomeBanner.vue";

describe("WelcomeBanner", () => {
  it("invites to the own wishlist", () => {
    const banner = mount(WelcomeBanner, {
      global: {
        stubs: {
          RouterLink: { props: ["to"], template: '<a :data-to="JSON.stringify(to)"><slot /></a>' },
        },
      },
    });

    expect(banner.get("h2").text()).not.toBe("");
    expect(JSON.parse(banner.get("a").attributes("data-to") ?? "null")).toEqual({
      name: "wishlist",
    });
  });
});
