import { computed, shallowRef } from "vue";
import type { FriendRequestReceived, FriendRequestSent, ListedFriend } from "../lib/gifter";
import { api } from "../services/api";
import { useAsyncResource } from "./useAsyncResource";
import { useModalMutation } from "./useModalMutation";
import { useMutation } from "./useMutation";

/** Friends and friend requests of the signed-in user, and the writes on them. */
export function useFriendsPage() {
  const { data, loading, failed, reload, refresh } = useAsyncResource(
    async (signal) => {
      const [{ friends }, requests] = await Promise.all([
        api.getFriends(signal),
        api.getFriendRequests(signal),
      ]);
      return { friends, requests };
    },
    { errorKey: "toast.friendsError" },
  );
  const friends = computed(() => data.value?.friends ?? []);
  const incoming = computed(() => data.value?.requests.received ?? []);
  const outgoing = computed(() => data.value?.requests.sent ?? []);
  const capabilities = computed(() => data.value?.requests.capabilities ?? []);
  // The open dialog: the invitation, or the question about removing the friend it holds.
  const { modal, busy: saving, mutate: send } = useModalMutation<"invite" | ListedFriend>(refresh);
  const removing = computed(() => (typeof modal.value === "object" ? modal.value : null));
  const { busy: updating, mutate: update } = useMutation();
  // One write at a time, so remembering the last one is enough to tell which button started it.
  const started = shallowRef("");
  type Action = "accept" | "decline" | "cancel";
  const isSaving = (requestId: string, action: Action) =>
    updating.value && started.value === `${action}:${requestId}`;

  function sendRequest(email: string) {
    return send({
      request: () => api.createFriendRequest(email),
      errorKey: "toast.sendRequestError",
      successKey: "toast.invitationSent",
    });
  }
  function removeFriend() {
    const friend = removing.value;
    if (!friend) return;
    return send({
      request: () => api.removeFriend(friend.id),
      errorKey: "toast.removeFriendError",
      successKey: "friends.removedSuccess",
    });
  }
  // The buttons stay disabled until the new lists arrive.
  function respondToRequest(request: FriendRequestReceived, accept: boolean) {
    if (updating.value) return;
    started.value = `${accept ? "accept" : "decline"}:${request.id}`;
    return update({
      request: () =>
        accept ? api.acceptFriendRequest(request.id) : api.deleteFriendRequest(request.id),
      errorKey: accept ? "toast.acceptRequestError" : "toast.declineRequestError",
      successKey: accept ? "friends.acceptedSuccess" : "friends.declinedSuccess",
      onSuccess: refresh,
    });
  }

  function cancelRequest(request: FriendRequestSent) {
    if (updating.value) return;
    started.value = `cancel:${request.id}`;
    return update({
      request: () => api.deleteFriendRequest(request.id),
      errorKey: "toast.cancelRequestError",
      successKey: "friends.cancelledSuccess",
      onSuccess: refresh,
    });
  }

  return {
    friends,
    incoming,
    outgoing,
    capabilities,
    loading,
    failed,
    reload,
    modal,
    removing,
    saving,
    updating,
    isSaving,
    sendRequest,
    removeFriend,
    respondToRequest,
    cancelRequest,
  };
}
