import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AuthForm from "./AuthForm.vue";

const mountForm = (busy = false) =>
  mount(AuthForm, {
    props: { submitLabel: "Send", busy },
    slots: { default: '<input name="email" />' },
  });

describe("AuthForm", () => {
  it("shows the fields above the submit button", () => {
    const form = mountForm();

    expect(form.find('input[name="email"]').exists()).toBe(true);
    expect(form.attributes("novalidate")).toBeDefined();
    expect(form.get('button[type="submit"]').text()).toBe("Send");
  });

  it("reports the submission without loading the page again", async () => {
    const form = mountForm();
    const event = new Event("submit", { cancelable: true });

    form.element.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(form.emitted("submit")).toHaveLength(1);
  });

  it("blocks the button while busy", () => {
    const button = mountForm(true).get("button");

    expect(button.attributes("disabled")).toBeDefined();
    expect(button.attributes("aria-busy")).toBe("true");
  });
});
