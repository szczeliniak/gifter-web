import { computed, shallowRef } from "vue";
import { HttpError } from "../lib/gifter";
import { t } from "../i18n";
import { showError, showSuccess } from "../lib/toast";
import type {
  FriendRequestReceived,
  FriendRequestSent,
  FriendRequestsCapability,
  ListedFriend,
} from "../lib/gifter";
import { api } from "../services/api";
import { usePagedResource } from "./usePagedResource";
import { useModalMutation } from "./useModalMutation";
import { useMutation } from "./useMutation";

type FriendsData = {
  friends: ListedFriend[];
  friendsTotal: number;
  received: FriendRequestReceived[];
  receivedTotal: number;
  sent: FriendRequestSent[];
  capabilities: FriendRequestsCapability[];
};

export function useFriendsPage() {
  const { data, loading, failed, reload, refresh, loadMore, loadingMore } = usePagedResource(
    async (signal, _source, page): Promise<FriendsData> => {
      const [friends, requests] = await Promise.all([
        api.getFriends(signal, page),
        api.getFriendRequests(signal, page),
      ]);
      return {
        friends: friends.friends,
        friendsTotal: friends.page.total,
        received: requests.received,
        receivedTotal: requests.page.total,
        sent: requests.sent,
        capabilities: requests.capabilities,
      };
    },
    {
      errorKey: "toast.friendsError",
      merge: (loaded, next) => ({
        ...loaded,
        friends: [...loaded.friends, ...next.friends],
        friendsTotal: next.friendsTotal,
        received: [...loaded.received, ...next.received],
        receivedTotal: next.receivedTotal,
      }),
    },
  );
  const friends = computed(() => data.value?.friends ?? []);
  const incoming = computed(() => data.value?.received ?? []);
  const outgoing = computed(() => data.value?.sent ?? []);
  const capabilities = computed(() => data.value?.capabilities ?? []);
  const friendsTotal = computed(() => data.value?.friendsTotal ?? 0);
  const incomingTotal = computed(() => data.value?.receivedTotal ?? 0);
  const hasMoreFriends = computed(() => friends.value.length < friendsTotal.value);
  const hasMoreIncoming = computed(() => incoming.value.length < incomingTotal.value);
  const { modal, busy: saving, mutate: send } = useModalMutation<"invite" | ListedFriend>(refresh);
  const removing = computed(() => (typeof modal.value === "object" ? modal.value : null));
  const { busy: updating, mutate: update } = useMutation();
  const started = shallowRef("");
  type Action = "accept" | "decline" | "cancel" | "resend";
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

  function resendRequest(request: FriendRequestSent) {
    if (updating.value) return;
    started.value = `resend:${request.id}`;
    return update({
      request: async () => {
        try {
          await api.resendFriendRequest(request.id);
          return "sent" as const;
        } catch (error) {
          if (error instanceof HttpError && error.status === 409) return "tooSoon" as const;
          if (error instanceof HttpError && error.status === 404) return "gone" as const;
          throw error;
        }
      },
      errorKey: "toast.resendRequestError",
      onSuccess: (result) => {
        if (result === "sent") return showSuccess(t("friends.resentSuccess"));
        if (result === "tooSoon") return showError(t("friends.resendTooSoon"));
        showError(t("friends.requestGone"));
        return refresh();
      },
    });
  }

  return {
    friends,
    friendsTotal,
    incoming,
    incomingTotal,
    outgoing,
    capabilities,
    hasMoreFriends,
    hasMoreIncoming,
    loadMore,
    loadingMore,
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
    resendRequest,
  };
}
