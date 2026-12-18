import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AppSpinner from "./AppSpinner.vue";

describe("AppSpinner", () => {
  it("spins without being announced and takes its size from the caller", () => {
    const spinner = mount(AppSpinner, { attrs: { class: "size-5" } });

    expect(spinner.classes()).toContain("animate-request-spin");
    expect(spinner.classes()).toContain("size-5");
    expect(spinner.attributes("aria-hidden")).toBe("true");
  });
});
