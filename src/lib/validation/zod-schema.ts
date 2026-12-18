import type { TypedSchema } from "vee-validate";
import * as z from "zod/mini";

/** Makes a `zod/mini` schema of a flat form usable as the `validationSchema` of VeeValidate 4. */
export function zodSchema<S extends z.ZodMiniType>(
  schema: S,
): TypedSchema<z.input<S>, z.output<S>> {
  return {
    __type: "VVTypedSchema",
    async parse(values) {
      const result = await z.safeParseAsync(schema, values);
      if (result.success) return { value: result.data, errors: [] };

      // VeeValidate keeps one entry per field, so the messages of a field are collected in it.
      const messages: Record<string, string[]> = {};
      for (const { path, message } of result.error.issues) {
        (messages[path.join(".")] ??= []).push(message);
      }
      return {
        errors: Object.entries(messages).map(([path, errors]) => ({ path, errors })),
      };
    },
  };
}
