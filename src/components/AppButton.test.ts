import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AppButton from "./AppButton.vue";
import AppSpinner from "./AppSpinner.vue";

describe("AppButton", () => {
  it("is a plain button that does not submit a form unless asked to", () => {
    expect(mount(AppButton).attributes("type")).toBe("button");
    expect(mount(AppButton, { attrs: { type: "submit" } }).attributes("type")).toBe("submit");
  });

  it("renders a link when given a target", () => {
    const button = mount(AppButton, {
      props: { to: { name: "friends" } },
      global: {
        stubs: {
          RouterLink: { props: ["to"], template: '<a :data-to="JSON.stringify(to)"><slot /></a>' },
        },
      },
    });

    expect(button.element.tagName).toBe("A");
    expect(JSON.parse(button.attributes("data-to") ?? "null")).toEqual({ name: "friends" });
    expect(button.attributes("type")).toBeUndefined();
  });

  it("shows a spinner and reports itself busy while loading", () => {
    const button = mount(AppButton, { props: { loading: true }, slots: { default: "Save" } });

    expect(button.findComponent(AppSpinner).exists()).toBe(true);
    expect(button.attributes("aria-busy")).toBe("true");
    expect(button.text()).toBe("Save");

    const idle = mount(AppButton);
    expect(idle.findComponent(AppSpinner).exists()).toBe(false);
    expect(idle.attributes("aria-busy")).toBeUndefined();
  });

  it("is blocked while loading or when the caller says so", () => {
    const blocked = (props: { loading?: boolean; disabled?: boolean }) =>
      mount(AppButton, { props }).attributes("disabled") !== undefined;

    expect(blocked({})).toBe(false);
    expect(blocked({ loading: true })).toBe(true);
    expect(blocked({ disabled: true })).toBe(true);
    expect(blocked({ loading: true, disabled: false })).toBe(true);
  });
});
