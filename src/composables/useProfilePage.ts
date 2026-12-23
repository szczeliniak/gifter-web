import { shallowRef } from "vue";
import { t, type MessageKey } from "../i18n";
import { HttpError, type UpdateUserRequest } from "../lib/gifter";
import { showSuccess } from "../lib/toast";
import { api } from "../services/api";
import { useAsyncResource } from "./useAsyncResource";
import { useModalMutation } from "./useModalMutation";
import { useMutation } from "./useMutation";
import { useSession } from "./useSession";

export function useProfilePage() {
  const { currentUser, updateUser, signOut } = useSession();
  const userId = currentUser.value?.id ?? "";
  const {
    data: profile,
    loading,
    failed,
    reload,
    refresh,
  } = useAsyncResource(
    async (signal) => {
      const loaded = await api.getUser(userId, signal);
      updateUser(loaded);
      return loaded;
    },
    { errorKey: "toast.profileError" },
  );
  const { modal, busy: saving, mutate } = useModalMutation<"edit" | "password" | "delete">(refresh);

  function save(input: UpdateUserRequest) {
    return mutate({
      request: () => api.updateUser(userId, input),
      errorKey: "toast.profileSaveError",
      successKey: "toast.profileSaved",
    });
  }

  const { busy: ending, mutate: end } = useMutation();
  const wrongPassword = shallowRef(false);

  function openWithPassword(dialog: "password" | "delete") {
    wrongPassword.value = false;
    modal.value = dialog;
  }

  function endSession(
    write: () => Promise<void>,
    errorKey: MessageKey,
    successKey: "password.changed" | "delete.done",
  ) {
    wrongPassword.value = false;
    return end({
      request: async () => {
        try {
          await write();
          return true;
        } catch (error) {
          // Another 400 is a rule that the form missed, not a wrong password.
          if (error instanceof HttpError && error.code === "WRONG_PASSWORD") return false;
          throw error;
        }
      },
      errorKey,
      onSuccess: (accepted) => {
        if (!accepted) {
          wrongPassword.value = true;
          return;
        }
        showSuccess(t(successKey));
        signOut();
      },
    });
  }

  function changePassword(currentPassword: string, newPassword: string) {
    return endSession(
      () => api.changePassword(userId, currentPassword, newPassword),
      "toast.changePasswordError",
      "password.changed",
    );
  }

  function deleteAccount(password: string) {
    return endSession(
      () => api.deleteAccount(userId, password),
      "toast.deleteAccountError",
      "delete.done",
    );
  }

  return {
    profile,
    loading,
    failed,
    reload,
    modal,
    saving,
    ending,
    wrongPassword,
    save,
    openWithPassword,
    changePassword,
    deleteAccount,
  };
}
