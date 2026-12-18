import { shallowRef } from "vue";
import { useMutation, type Mutation } from "./useMutation";

export function useModalMutation<Modal>(reload: () => unknown) {
  const modal = shallowRef<Modal | null>(null);
  const { busy, mutate: mutateBase } = useMutation();

  async function mutate(options: Omit<Mutation<unknown>, "onSuccess">) {
    // A write may finish after the user opened another modal, which must stay open.
    const submittedFrom = modal.value;
    let reloaded = false;
    await mutateBase({
      ...options,
      onSuccess: async () => {
        await reload();
        reloaded = true;
      },
    });
    // Closed only now that nothing is busy: closing returns the focus to the button that opened the
    // modal, which cannot take it while disabled.
    if (reloaded && modal.value === submittedFrom) modal.value = null;
  }

  return { modal, busy, mutate };
}
