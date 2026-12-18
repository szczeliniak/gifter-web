import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { icons } from "../lib/icons";
import AppIcon from "./AppIcon.vue";

describe("AppIcon", () => {
  it("draws the named icon as decoration", () => {
    const icon = mount(AppIcon, { props: { name: "home" } });

    expect(icon.get("path").attributes("d")).toBe(icons.home);
    expect(icon.attributes("aria-hidden")).toBe("true");
    expect(icon.attributes("stroke")).toBe("currentColor");
  });
});
