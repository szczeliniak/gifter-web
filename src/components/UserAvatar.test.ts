import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import UserAvatar from "./UserAvatar.vue";

const initials = (name: string) => mount(UserAvatar, { props: { name } }).text();

describe("UserAvatar", () => {
  it("shows the capitalised initials of the first two words", () => {
    expect(initials("alex kim")).toBe("AK");
    expect(initials("Anna Maria Nowak")).toBe("AM");
  });

  it("copes with a single word and with extra whitespace", () => {
    expect(initials("Alex")).toBe("A");
    expect(initials("  Alex   Kim  ")).toBe("AK");
    expect(initials("   ")).toBe("");
  });

  it("is hidden from assistive technology, peach by default", () => {
    const avatar = mount(UserAvatar, { props: { name: "Alex Kim" } });

    expect(avatar.attributes("aria-hidden")).toBe("true");
    expect(avatar.classes()).toContain("bg-peach");
  });

  it("takes its colour and size from the props", () => {
    const avatar = mount(UserAvatar, { props: { name: "Mia", color: "SAGE", size: "large" } });

    expect(avatar.classes()).toEqual(expect.arrayContaining(["bg-sage", "border-4"]));
    expect(avatar.classes()).not.toContain("bg-peach");
  });
});
