import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import NewPasswordField from "./NewPasswordField.vue";

describe("NewPasswordField", () => {
  it("asks for a new password of at least 8 characters", () => {
    const field = mount(NewPasswordField, { props: { label: "Password", modelValue: "" } });
    const input = field.get("input");

    expect(field.get("label").text()).toBe("Password");
    expect(input.attributes()).toMatchObject({
      type: "password",
      minlength: "8",
      autocomplete: "new-password",
      placeholder: "At least 8 characters",
    });
    expect(input.attributes("required")).toBeDefined();
  });

  it("reports what is typed", async () => {
    const field = mount(NewPasswordField, { props: { label: "Password", modelValue: "" } });

    await field.get("input").setValue("long enough");

    expect(field.emitted("update:modelValue")).toEqual([["long enough"]]);
  });

  it("marks the field with the message it is given", () => {
    const field = mount(NewPasswordField, {
      props: { label: "Password", modelValue: "", error: "Too short." },
    });

    expect(field.get('[role="alert"]').text()).toBe("Too short.");
    expect(field.get("input").attributes("aria-invalid")).toBe("true");
  });
});
