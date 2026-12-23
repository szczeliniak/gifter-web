import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import ProfileCard from "./ProfileCard.vue";
import UserAvatar from "./UserAvatar.vue";

const mountCard = (bio: string, email?: string) =>
  mount(ProfileCard, {
    props: { name: "Mia Kowalska", email, color: "SAGE", bio },
    slots: { default: "<span>More</span>" },
  });

describe("ProfileCard", () => {
  it("shows the avatar, name, description and what the caller adds", () => {
    const card = mountCard("Books and tea.");

    expect(card.getComponent(UserAvatar).props()).toMatchObject({
      name: "Mia Kowalska",
      color: "SAGE",
      size: "large",
    });
    expect(card.get("h2").text()).toBe("Mia Kowalska");
    expect(card.get("p").text()).toBe("Books and tea.");
    expect(card.text()).toContain("More");
  });

  it("shows the email under the name when given, and leaves it out otherwise", () => {
    const withEmail = mountCard("Books and tea.", "mia@example.com");

    expect(withEmail.get("h2").element.nextElementSibling?.textContent?.trim()).toBe(
      "mia@example.com",
    );
    expect(mountCard("Books and tea.").text()).not.toContain("@");
  });

  it("leaves out an empty description", () => {
    expect(mountCard("").find("p").exists()).toBe(false);
  });
});
