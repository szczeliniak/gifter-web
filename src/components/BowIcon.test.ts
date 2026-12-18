import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import BowIcon from "./BowIcon.vue";

describe("BowIcon", () => {
  it("is decorative and follows the text around it", () => {
    const icon = mount(BowIcon, { attrs: { class: "text-primary" } });

    expect(icon.attributes("aria-hidden")).toBe("true");
    expect(icon.attributes("stroke")).toBe("currentColor");
    expect(icon.classes()).toContain("size-[1em]");
    expect(icon.classes()).toContain("text-primary");
  });
});
