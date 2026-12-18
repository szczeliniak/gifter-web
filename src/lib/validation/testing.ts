import { flushPromises } from "@vue/test-utils";

/** For tests: VeeValidate checks a form a few milliseconds after it is asked to. */
export async function flushValidation() {
  await new Promise((resolve) => setTimeout(resolve, 20));
  await flushPromises();
}
