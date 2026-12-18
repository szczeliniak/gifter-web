import { useForm } from "vee-validate";
import { nextTick } from "vue";
import type * as z from "zod/mini";
import { t, type MessageKey } from "../i18n";
import { zodSchema } from "../lib/validation";

type Values = Record<string, string>;

// Only one form is on screen at a time, so the first marked control of the page is one of it.
const focusFirstError = () => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();

/**
 * A form checked against a schema when it is submitted. A field marked with an error is checked
 * again with every change, so the message goes away once the value is right.
 */
export function useValidatedForm<S extends z.ZodMiniType<Values, Values>>(
  schema: S,
  initialValues: z.input<S>,
) {
  const { defineField, errors, handleSubmit, setFieldError } = useForm<Values, Values>({
    validationSchema: zodSchema(schema),
    initialValues,
  });
  type Field = keyof z.input<S> & string;

  /** The model of a field, for `v-model`. */
  function model(name: Field) {
    const [value] = defineField(name, (state) => ({
      validateOnBlur: false,
      validateOnModelUpdate: state.errors.length > 0,
    }));
    return value;
  }

  /** The message of a field in the active language, or an empty string. */
  function error(name: Field) {
    const key = errors.value[name] as MessageKey | undefined;
    return key ? t(key) : "";
  }

  /** Marks a field with what only the backend can tell, such as a taken address. */
  function reject(name: Field, key: MessageKey) {
    setFieldError(name, key);
  }

  /**
   * `onValid` gets the values as the schema returns them, e.g. trimmed. A form that fails moves focus
   * to the first field to correct.
   */
  function submitter(onValid: (values: z.output<S>) => unknown) {
    const submit = handleSubmit(
      (values) => void onValid(values as z.output<S>),
      // The fields are marked only once the page renders the errors.
      () => void nextTick(focusFirstError),
    );
    return () => submit();
  }

  return { model, error, reject, submitter };
}
