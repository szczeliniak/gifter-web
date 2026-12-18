import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import SectionHeading from "./SectionHeading.vue";

describe("SectionHeading", () => {
  it("shows the count next to the title and the optional description", () => {
    const heading = mount(SectionHeading, { props: { title: "Friends", count: 3 } });

    expect(heading.get("h2").text()).toMatch(/^Friends\s*3$/);
    expect(heading.find("p").exists()).toBe(false);
  });
});
