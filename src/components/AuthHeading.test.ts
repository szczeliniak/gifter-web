import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AuthHeading from "./AuthHeading.vue";

describe("AuthHeading", () => {
  it("shows the title and the description of the page", () => {
    const heading = mount(AuthHeading, { props: { title: "Welcome", description: "Sign in." } });

    expect(heading.get("h1").text()).toBe("Welcome");
    expect(heading.get("p").text()).toBe("Sign in.");
  });
});
