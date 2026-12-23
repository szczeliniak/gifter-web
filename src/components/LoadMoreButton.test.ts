import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import LoadMoreButton from "./LoadMoreButton.vue";

describe("LoadMoreButton", () => {
  it("asks for more on click", async () => {
    const button = mount(LoadMoreButton, { props: { loading: false } });

    expect(button.text()).toBe("Load more");
    await button.get("button").trigger("click");

    expect(button.emitted("click")).toHaveLength(1);
  });

  it("is disabled while loading", () => {
    const button = mount(LoadMoreButton, { props: { loading: true } });

    expect(button.get("button").attributes("disabled")).toBeDefined();
  });
});
