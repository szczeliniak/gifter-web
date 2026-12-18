import { flushPromises, mount } from "@vue/test-utils";
import { useForm } from "vee-validate";
import { defineComponent, h } from "vue";
import { describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";
import { email, handoverDate, newPassword, optionalText, requiredText } from "./rules";
import { zodSchema } from "./zod-schema";

const schema = z.object({ name: requiredText(5), email: email(), password: newPassword() });

/** A form as a component would set it up, which `useForm` needs to run in. */
function openForm(initialValues?: z.input<typeof schema>) {
  const submitted = vi.fn();
  let form!: ReturnType<typeof useForm<z.input<typeof schema>, z.output<typeof schema>>>;
  mount(
    defineComponent({
      setup() {
        form = useForm({
          validationSchema: zodSchema(schema),
          ...(initialValues ? { initialValues } : {}),
        });
        return () => h("form");
      },
    }),
  );
  const submit = async () => {
    await form.handleSubmit((values) => submitted(values))();
    await flushPromises();
  };
  return { form, submit, submitted };
}

describe("zodSchema", () => {
  it("submits the values as the schema returns them", async () => {
    const { form, submit, submitted } = openForm({
      name: "  Alex ",
      email: "alex@example.com",
      password: " secret 1 ",
    });

    await submit();

    expect(submitted).toHaveBeenCalledExactlyOnceWith({
      name: "Alex",
      email: "alex@example.com",
      password: " secret 1 ",
    });
    expect(form.errors.value).toEqual({});
  });

  it("puts a message key at each field that fails and submits nothing", async () => {
    const { form, submit, submitted } = openForm({
      name: "   ",
      email: "alex",
      password: "short",
    });

    await submit();

    expect(form.errors.value).toEqual({
      name: "validation.required",
      email: "validation.email",
      password: "validation.passwordTooShort",
    });
    expect(submitted).not.toHaveBeenCalled();
  });

  it("asks for fields that were never filled in", async () => {
    const { form, submit } = openForm();

    await submit();

    expect(form.errors.value).toEqual({
      name: "validation.required",
      email: "validation.required",
      password: "validation.required",
    });
  });

  it("keeps every message of a field together", async () => {
    const twice = z.object({
      code: z
        .string()
        .check(z.minLength(3, "validation.tooLong"), z.regex(/^\d+$/, "validation.email")),
    });

    const result = await zodSchema(twice).parse({ code: "a" });

    expect(result.errors).toEqual([
      { path: "code", errors: ["validation.tooLong", "validation.email"] },
    ]);
  });

  it("rejects a text over its limit", async () => {
    const result = await zodSchema(schema).parse({
      name: "Alexandra",
      email: "alex@example.com",
      password: "long enough",
    });

    expect(result.errors).toEqual([{ path: "name", errors: ["validation.tooLong"] }]);
  });

  it("lets an optional text stay empty, but not grow over its limit", async () => {
    const optional = zodSchema(z.object({ bio: optionalText(3) }));

    expect(await optional.parse({ bio: "   " })).toEqual({ value: { bio: "" }, errors: [] });
    expect((await optional.parse({ bio: "long" })).errors).toEqual([
      { path: "bio", errors: ["validation.tooLong"] },
    ]);
  });

  it("takes an address with surrounding spaces and a handover date within range", async () => {
    const handover = zodSchema(z.object({ date: handoverDate(() => "2026-01-10") }));

    expect(await zodSchema(z.object({ to: email() })).parse({ to: " a@b.co " })).toEqual({
      value: { to: "a@b.co" },
      errors: [],
    });
    expect((await handover.parse({ date: "2026-07-10" })).errors).toEqual([]);
    for (const date of ["", "2026-01-09", "2026-07-11"]) {
      expect((await handover.parse({ date })).errors).toEqual([
        { path: "date", errors: ["validation.dateRange"] },
      ]);
    }
  });

  it.each([
    "alex@example.com",
    "a.b+gifts`1@sub.example.co",
    "jan@łódź.pl",
    "jan@przykład.żółć",
    "jan@localhost",
  ])("accepts the address %s", async (address) => {
    const result = await zodSchema(z.object({ to: email() })).parse({ to: address });

    expect(result.errors).toEqual([]);
  });

  it.each([
    "alex",
    "alex@",
    "@example.com",
    "alex@@example.com",
    "alex smith@example.com",
    "żaneta@example.com",
    "alex@-example.com",
    "alex@example-.com",
    "alex@example..com",
    "alex@example.com/x",
  ])("rejects the address %s", async (address) => {
    const result = await zodSchema(z.object({ to: email() })).parse({ to: address });

    expect(result.errors).toEqual([{ path: "to", errors: ["validation.email"] }]);
  });
});
