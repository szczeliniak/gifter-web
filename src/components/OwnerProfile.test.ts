import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import OwnerProfile from "./OwnerProfile.vue";

const owner = {
  name: "Mia Kowal",
  email: "mia.kowal@example.com",
  color: "SAGE" as const,
  bio: "Loves tea",
  receivedCount: 4,
  givenCount: 0,
};

describe("OwnerProfile", () => {
  it("shows who the list belongs to and both counts, also a zero", () => {
    const profile = mount(OwnerProfile, { props: { owner } });

    expect(profile.get("h2").text()).toBe("Mia Kowal");
    expect(profile.text()).toContain("mia.kowal@example.com");
    expect(profile.get("p").text()).toBe("Loves tea");
    expect(profile.findAll("dt").map((term) => term.text())).toEqual([
      "Gifts received:",
      "Gifts given:",
    ]);
    expect(profile.findAll("dd").map((value) => value.text())).toEqual(["4", "0"]);
  });

  it("leaves out an empty description", () => {
    const profile = mount(OwnerProfile, { props: { owner: { ...owner, bio: "" } } });

    expect(profile.find("p").exists()).toBe(false);
  });
});
