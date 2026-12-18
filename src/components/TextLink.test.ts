import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import TextLink from "./TextLink.vue";

describe("TextLink", () => {
  it("is plain text without a target", () => {
    const link = mount(TextLink, { slots: { default: "Open" } });

    expect(link.element.tagName).toBe("SPAN");
    expect(link.text()).toBe("Open");
  });

  it("is a link with a target", () => {
    const link = mount(TextLink, {
      props: { to: { name: "friends" } },
      slots: { default: "Open" },
      global: {
        stubs: { RouterLink: { props: ["to"], template: '<a :href="to.name"><slot /></a>' } },
      },
    });

    expect(link.element.tagName).toBe("A");
    expect(link.attributes("href")).toBe("friends");
  });
});
