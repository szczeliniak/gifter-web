import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import IconButton from "./IconButton.vue";

describe("IconButton", () => {
  it("does not submit a surrounding form", () => {
    expect(mount(IconButton).attributes("type")).toBe("button");
  });
});
