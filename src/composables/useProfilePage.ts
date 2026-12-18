import { shallowRef } from "vue";
import { t, type MessageKey } from "../i18n";
import { expectStatus, type UserProfileInput } from "../lib/gifter";
import { showSuccess } from "../lib/toast";
import { api } from "../services/api";
import { useAsyncResource } from "./useAsyncResource";
import { useModalMutation } from "./useModalMutation";
import { useMutation } from "./useMutation";
import { useSession } from "./useSession";

/** The profile of the signed-in user and the writes on the account. */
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
      // The name or color may have changed elsewhere, e.g. on another device.
      updateUser(loaded);
      return loaded;
    },
    { errorKey: "toast.profileError" },
  );
  const { modal, busy: saving, mutate } = useModalMutation<"edit" | "password" | "delete">(refresh);

  function save(input: UserProfileInput) {
    return mutate({
      request: () => api.updateUser(userId, input),
      errorKey: "toast.profileSaveError",
      successKey: "toast.profileSaved",
    });
  }

  // Writes confirmed with the password are no modal mutations: nothing is reloaded, the session ends.
  const { busy: ending, mutate: end } = useMutation();
  const wrongPassword = shallowRef(false);

  function openWithPassword(dialog: "password" | "delete") {
    wrongPassword.value = false;
    modal.value = dialog;
  }

  /** A wrong password is an expected answer with its own message. */
  function endSession(
    write: () => Promise<void>,
    errorKey: MessageKey,
    successKey: "password.changed" | "delete.done",
  ) {
    wrongPassword.value = false;
    return end({
      request: () => {
        const accepted = write().then(() => true);
        return expectStatus(accepted, [400], false);
      },
      errorKey,
      onSuccess: (accepted) => {
        if (!accepted) {
          wrongPassword.value = true;
          return;
        }
        showSuccess(t(successKey));
        // The backend no longer accepts the token of this session.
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
