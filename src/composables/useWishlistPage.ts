import { computed, watch } from "vue";
import { useRoute } from "vue-router";
import type {
  MyWishlistItem,
  MyWishlistResponse,
  WishlistItemFields,
  WishlistItemsResponse,
} from "../lib/gifter";
import { api } from "../services/api";
import { useAsyncResource } from "./useAsyncResource";
import { useModalMutation } from "./useModalMutation";
import { useSession } from "./useSession";

export type WishlistModal =
  | { type: "WISH" | "SUGGESTION"; item?: MyWishlistItem }
  | { type: "reserve" | "delete"; item: MyWishlistItem };

/** The wishlist of the user named in the route path, or of the signed-in user, and its writes. */
export function useWishlistPage() {
  const route = useRoute();
  const { currentUser } = useSession();
  const currentUserId = computed(() => currentUser.value?.id ?? "");
  const ownerId = computed(() => {
    const userId = route.params["userId"];
    return typeof userId === "string" ? userId : currentUserId.value;
  });
  const own = computed(() => ownerId.value === currentUserId.value);

  const {
    data: page,
    loading,
    failed,
    reload,
    refresh,
  } = useAsyncResource(
    (signal, id: string): Promise<MyWishlistResponse | WishlistItemsResponse> =>
      id === currentUserId.value ? api.getMyWishlist(signal) : api.getWishlist(id, signal),
    { source: () => ownerId.value, clearOnChange: true, errorKey: "toast.wishlistError" },
  );
  const items = computed(() => page.value?.items ?? []);
  /** Only another user's list says whose it is. */
  const owner = computed(() =>
    page.value && "owner" in page.value ? page.value.owner : undefined,
  );
  const capabilities = computed(() => page.value?.capabilities ?? []);
  const { modal, busy, mutate } = useModalMutation<WishlistModal>(refresh);

  watch(ownerId, () => (modal.value = null));

  function saveItem(fields: WishlistItemFields) {
    if (modal.value?.type !== "WISH" && modal.value?.type !== "SUGGESTION") return;
    const { type: kind, item } = modal.value;
    const updated = kind === "SUGGESTION" ? "toast.suggestionUpdated" : "toast.itemUpdated";
    return mutate({
      request: () =>
        item
          ? api.updateWishlistItem(item.id, fields)
          : api.createWishlistItem({ userId: ownerId.value, kind, ...fields }),
      errorKey: item ? "toast.updateGiftError" : "toast.saveGiftError",
      successKey: item ? updated : "toast.giftAdded",
    });
  }

  function reserveItem(date: string) {
    if (modal.value?.type !== "reserve") return;
    const itemId = modal.value.item.id;
    return mutate({
      request: () => api.reserveWishlistItem(itemId, date),
      errorKey: "toast.reserveGiftError",
      successKey: "toast.giftReserved",
    });
  }

  function deleteItem() {
    if (modal.value?.type !== "delete") return;
    const itemId = modal.value.item.id;
    return mutate({
      request: () => api.deleteWishlistItem(itemId),
      errorKey: "toast.deleteGiftError",
      successKey: "toast.giftRemoved",
    });
  }

  return {
    owner,
    items,
    capabilities,
    own,
    loading,
    failed,
    reload,
    modal,
    busy,
    saveItem,
    reserveItem,
    deleteItem,
  };
}
