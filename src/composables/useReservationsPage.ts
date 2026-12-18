import { computed, ref } from "vue";
import type { Reservation, ReservationFilter } from "../lib/gifter";
import { api } from "../services/api";
import { useAsyncResource } from "./useAsyncResource";
import { useModalMutation } from "./useModalMutation";

export type ReservationModal = { type: "date" | "confirm" | "cancel"; item: Reservation };

// Texts and request of the two actions that ask for confirmation first.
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

/** The reservations the backend returns for the selected filter and the writes on them. */
export function useReservationsPage() {
  const statusFilter = ref<ReservationFilter>("ALL");
  const {
    data: reservationsData,
    loading,
    failed,
    reload,
    refresh,
  } = useAsyncResource((signal, filter: ReservationFilter) => api.getReservations(filter, signal), {
    source: () => statusFilter.value,
    errorKey: "toast.reservationsError",
  });
  const items = computed(() => reservationsData.value?.reservations ?? []);
  const { modal, busy, mutate } = useModalMutation<ReservationModal>(refresh);
  /** Texts of the open confirmation, if the open modal is one. */
  const confirmation = computed(() => {
    if (!modal.value || modal.value.type === "date") return null;
    const { title, description, confirmLabel } = actions[modal.value.type];
    return { title, description, confirmLabel, danger: modal.value.type === "cancel" };
  });

  function saveDate(date: string) {
    if (modal.value?.type !== "date") return;
    const { id, itemId } = modal.value.item;
    return mutate({
      request: () => api.updateWishlistReservationDate(itemId, id, date),
      errorKey: "toast.updateDateError",
      successKey: "toast.dateUpdated",
    });
  }
  function submitAction() {
    if (!modal.value || modal.value.type === "date") return;
    const { id, itemId } = modal.value.item;
    const { request, errorKey, successKey } = actions[modal.value.type];
    return mutate({
      request: () => request(itemId, id),
      errorKey,
      successKey,
    });
  }

  return {
    statusFilter,
    items,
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
