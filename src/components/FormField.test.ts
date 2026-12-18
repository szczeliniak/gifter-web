import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import FormField from "./FormField.vue";

const open = (error?: string) =>
  mount(FormField, {
    props: { label: "Name", ...(error && { error }) },
    slots: { default: '<template #default="{ field }"><input v-bind="field" /></template>' },
  });

describe("FormField", () => {
  it("labels its control and says nothing without an error", () => {
    const view = open();

    expect(view.get("label").text()).toBe("Name");
    expect(view.find('[role="alert"]').exists()).toBe(false);
    expect(view.get("input").attributes("aria-invalid")).toBeUndefined();
    expect(view.get("input").attributes("aria-describedby")).toBeUndefined();
  });

  it("ties the error to the control, outside its label", () => {
    const view = open("Required");
    const input = view.get("input");

    expect(input.attributes("aria-invalid")).toBe("true");
    expect(view.get(`[id="${input.attributes("aria-describedby")}"]`).text()).toBe("Required");
    expect(view.get("label").text()).toBe("Name");
  });
});
