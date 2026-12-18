import { enableAutoUnmount, mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";
import { setLocale } from "../i18n";
import { email, requiredText } from "../lib/validation";
import { flushValidation } from "../lib/validation/testing";
import { useValidatedForm } from "./useValidatedForm";

const schema = z.object({ name: requiredText(100), email: email() });

/** A form as a component would set it up, which `useForm` needs to run in. */
function openForm() {
  const submitted = vi.fn();
  let api!: ReturnType<typeof setUp>;
  function setUp() {
    const form = useValidatedForm(schema, { name: "", email: "" });
    return {
      ...form,
      name: form.model("name"),
      email: form.model("email"),
      submit: form.submitter(submitted),
    };
  }
  const control = (name: "name" | "email") =>
    h("input", { name, "aria-invalid": api.error(name) ? "true" : undefined });
  const view = mount(
    defineComponent({
      setup() {
        api = setUp();
        return () => h("form", [control("name"), control("email")]);
      },
    }),
    { attachTo: document.body },
  );
  const submit = async () => {
    await api.submit();
    await flushValidation();
  };
  return { form: api, submit, submitted, view };
}

beforeEach(() => setLocale("en"));
// The forms are attached to the document, where focus moves to the first marked field.
enableAutoUnmount(afterEach);

describe("useValidatedForm", () => {
  it("says nothing before the form is submitted", async () => {
    const { form } = openForm();

    form.email.value = "alex";
    await flushValidation();

    expect(form.error("email")).toBe("");
  });

  it("marks the failing fields in the active language", async () => {
    const { form, submit, submitted } = openForm();

    await submit();

    expect(form.error("name")).toBe("Fill in this field.");
    setLocale("pl");
    expect(form.error("name")).toBe("Wypełnij to pole.");
    expect(submitted).not.toHaveBeenCalled();
  });

  it("checks a marked field again while it is being corrected", async () => {
    const { form, submit } = openForm();
    await submit();

    form.email.value = "alex";
    await flushValidation();
    expect(form.error("email")).toBe("Enter a valid email address.");

    form.email.value = "alex@example.com";
    await flushValidation();
    expect(form.error("email")).toBe("");
  });

  it("submits the values as the schema returns them", async () => {
    const { form, submit, submitted } = openForm();
    form.name.value = " Alex ";
    form.email.value = "alex@example.com";

    await submit();

    expect(submitted).toHaveBeenCalledExactlyOnceWith({ name: "Alex", email: "alex@example.com" });
  });

  it("shows what the backend rejects until the value changes", async () => {
    const { form } = openForm();
    form.email.value = "alex@example.com";

    form.reject("email", "validation.emailTaken");
    await flushValidation();
    expect(form.error("email")).toBe("An account with this email already exists.");

    form.email.value = "mia@example.com";
    await flushValidation();
    expect(form.error("email")).toBe("");
  });

  it("moves focus to the first field to correct", async () => {
    const { form, submit, view } = openForm();
    form.name.value = "Alex";

    await submit();

    expect(document.activeElement).toBe(view.get('input[name="email"]').element);
  });
});
