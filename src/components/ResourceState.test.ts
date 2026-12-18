import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import ResourceState from "./ResourceState.vue";

const mountState = (props: { loading: boolean; failed: boolean }) =>
  mount(ResourceState, { props, slots: { default: "<p>Content</p>" } });

describe("ResourceState", () => {
  it("shows the content once loaded", () => {
    const state = mountState({ loading: false, failed: false });

    expect(state.text()).toBe("Content");
    expect(state.find('[role="status"]').exists()).toBe(false);
    expect(state.find('[role="alert"]').exists()).toBe(false);
  });

  it("shows a loading status instead of the content", () => {
    const state = mountState({ loading: true, failed: false });

    expect(state.get('[role="status"]').text()).toBe("Loading…");
    expect(state.text()).not.toContain("Content");
  });

  it("prefers loading over a previous failure while retrying", () => {
    const state = mountState({ loading: true, failed: true });

    expect(state.find('[role="status"]').exists()).toBe(true);
    expect(state.find('[role="alert"]').exists()).toBe(false);
  });

  it("shows the error with a retry button instead of the content", async () => {
    const state = mountState({ loading: false, failed: true });

    expect(state.get('[role="alert"]').text()).toContain("Something went wrong");
    expect(state.text()).not.toContain("Content");
    expect(state.emitted("retry")).toBeUndefined();

    await state.get('[role="alert"] button').trigger("click");

    expect(state.emitted("retry")).toHaveLength(1);
  });
});
