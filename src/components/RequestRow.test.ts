import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import RequestRow from "./RequestRow.vue";

describe("RequestRow", () => {
  it("shows the user next to the given actions", () => {
    const row = mount(RequestRow, {
      props: { name: "Mia Stone", color: "SAGE", detail: "Likes plants" },
      slots: { default: "<button>Accept</button>" },
    });

    expect(row.get("h3").text()).toBe("Mia Stone");
    expect(row.get("p").text()).toBe("Likes plants");
    expect(row.get("button").text()).toBe("Accept");
  });

  it("leaves out the line under the name when there is nothing to say", () => {
    const row = mount(RequestRow, { props: { name: "ola@example.com" } });

    expect(row.get("h3").text()).toBe("ola@example.com");
    expect(row.find("p").exists()).toBe(false);
  });
});
