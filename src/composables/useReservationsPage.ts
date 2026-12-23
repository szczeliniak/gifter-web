import { computed, ref } from "vue";
import type { Reservation, ReservationFilter } from "../lib/gifter";
import { api } from "../services/api";
import { mergeList, usePagedResource } from "./usePagedResource";
import { useModalMutation } from "./useModalMutation";

export type ReservationModal = { type: "date" | "confirm" | "cancel"; item: Reservation };

const actions = {
  confirm: {
    title: "reservations.confirmTitle",
    description: "reservations.confirmDescription",
    confirmLabel: "reservations.confirmYes",
    errorKey: "toast.confirmReservationError",
    successKey: "toast.giftConfirmed",
    request: (itemId: string, id: string) => api.confirmWishlistReservation(itemId, id),
  },
  cancel: {
    title: "reservations.cancelTitle",
    description: "reservations.cancelDescription",
    confirmLabel: "reservations.cancel",
    errorKey: "toast.cancelReservationError",
    successKey: "toast.reservationCancelled",
    request: (itemId: string, id: string) => api.cancelWishlistReservation(itemId, id),
  },
} as const;

export function useReservationsPage() {
  const statusFilter = ref<ReservationFilter>("ALL");
  const {
    data: reservationsData,
    loading,
    failed,
    reload,
    refresh,
    loadMore,
    loadingMore,
  } = usePagedResource(
    (signal, filter: ReservationFilter, page) => api.getReservations(filter, signal, page),
    {
      source: () => statusFilter.value,
      errorKey: "toast.reservationsError",
      merge: mergeList("reservations"),
    },
  );
  const items = computed(() => reservationsData.value?.reservations ?? []);
  const hasMore = computed(() => items.value.length < (reservationsData.value?.page.total ?? 0));
  const { modal, busy, mutate } = useModalMutation<ReservationModal>(refresh);
  const confirmation = computed(() => {
    if (!modal.value || modal.value.type === "date") return null;
    const { title, description, confirmLabel } = actions[modal.value.type];
    return { title, description, confirmLabel, danger: modal.value.type === "cancel" };
  });

  function saveDate(date: string) {
    if (modal.value?.type !== "date") return;
    const { id, wishlistItemId } = modal.value.item;
    return mutate({
      request: () => api.updateWishlistReservationDate(wishlistItemId, id, date),
      errorKey: "toast.updateDateError",
      successKey: "toast.dateUpdated",
    });
  }
  function submitAction() {
    if (!modal.value || modal.value.type === "date") return;
    const { id, wishlistItemId } = modal.value.item;
    const { request, errorKey, successKey } = actions[modal.value.type];
    return mutate({
      request: () => request(wishlistItemId, id),
      errorKey,
      successKey,
    });
  }

  return {
    statusFilter,
    items,
    hasMore,
    loadMore,
    loadingMore,
    loading,
    failed,
    reload,
    modal,
    busy,
    confirmation,
    saveDate,
    submitAction,
  };
}
