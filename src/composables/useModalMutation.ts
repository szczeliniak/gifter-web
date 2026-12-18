import { shallowRef } from "vue";
import { useMutation, type Mutation } from "./useMutation";

/**
 * The open modal of a view and writes that, once they succeed, reload the view's data and close it.
 */
export function useModalMutation<Modal>(reload: () => unknown) {
  const modal = shallowRef<Modal | null>(null);
  const { busy, mutate: mutateBase } = useMutation();

  function mutate(options: Omit<Mutation<unknown>, "onSuccess">) {
    // A write may finish after the user opened another modal, which must stay open.
    const submittedFrom = modal.value;
    return mutateBase({
      ...options,
      // The modal stays open and busy until the new data arrives.
      onSuccess: async () => {
        await reload();
        if (modal.value === submittedFrom) modal.value = null;
      },
    });
  }

  return { modal, busy, mutate };
}
