import { shallowRef } from "vue";
import type { MessageKey } from "../i18n";
import { withFeedback } from "../services/api";

export type Mutation<T> = {
  request: () => Promise<T>;
  errorKey: MessageKey;
  successKey?: MessageKey;
  /** Runs only after the request succeeded. A returned promise keeps the mutation busy. */
  onSuccess?: (result: T) => unknown;
};

/** A write that reports its outcome in a toast and ignores repeated submissions while pending. */
export function useMutation() {
  const busy = shallowRef(false);

  async function mutate<T>({ request, errorKey, successKey, onSuccess }: Mutation<T>) {
    if (busy.value) return;

    busy.value = true;
    try {
      let result: T;
      try {
        result = await withFeedback(request(), errorKey, successKey);
      } catch {
        // withFeedback has already shown the failure to the user.
        return;
      }
      await onSuccess?.(result);
    } catch (error) {
      // Only a failing onSuccess gets here, which is a bug rather than something to tell the user.
      console.error(error);
    } finally {
      busy.value = false;
    }
  }

  return { busy, mutate };
}
