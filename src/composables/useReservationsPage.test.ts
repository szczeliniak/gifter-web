import { flushPromises } from "@vue/test-utils";
import { effectScope } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Reservation } from "../lib/gifter";
import { useReservationsPage } from "./useReservationsPage";
import { pageOf } from "../lib/gifter/testing";

const api = vi.hoisted(() => ({
  getReservations: vi.fn(),
  updateWishlistReservationDate: vi.fn(),
  cancelWishlistReservation: vi.fn(),
  confirmWishlistReservation: vi.fn(),
}));
vi.mock("../services/api", () => ({
  api,
  withFeedback: <T>(request: Promise<T>) => request,
}));

const reservation: Reservation = {
  id: "r1",
  wishlistItemId: "i1",
  name: "Mug",
  description: "",
  date: "2026-06-10",
  status: "ACTIVE",
  capabilities: ["CAN_CHANGE_DATE", "CAN_CANCEL"],
  recipient: { name: "Emma Wilson", color: "SAGE" },
};
const pending: Reservation = { ...reservation, id: "r2", wishlistItemId: "i2", status: "PENDING" };
const expired: Reservation = { ...reservation, id: "r3", wishlistItemId: "i3", status: "EXPIRED" };

async function open() {
  const scope = effectScope();
  const page = scope.run(() => useReservationsPage())!;
  await flushPromises();
  const ids = () => page.items.value.map((item) => item.id);
  return { page, ids, scope };
}

beforeEach(() => {
  vi.clearAllMocks();
  api.getReservations.mockResolvedValue({
    reservations: [reservation, pending, expired],
    page: pageOf([reservation, pending, expired]),
  });
});

describe("useReservationsPage", () => {
  it("shows what the backend returns for the selected filter", async () => {
    const { page, ids, scope } = await open();
    expect(ids()).toEqual(["r1", "r2", "r3"]);

    api.getReservations.mockResolvedValue({ reservations: [expired], page: pageOf([expired]) });
    page.statusFilter.value = "ACTIVE";
    await flushPromises();
    expect(ids()).toEqual(["r3"]);

    page.statusFilter.value = "EXPIRED";
    await flushPromises();
    expect(api.getReservations.mock.calls).toEqual([
      ["ALL", expect.any(AbortSignal), { limit: 50, offset: 0 }],
      ["ACTIVE", expect.any(AbortSignal), { limit: 50, offset: 0 }],
      ["EXPIRED", expect.any(AbortSignal), { limit: 50, offset: 0 }],
    ]);
    scope.stop();
  });

  it("loads the list again after a new handover date", async () => {
    const { page, scope } = await open();
    page.modal.value = { type: "date", item: reservation };
    expect(page.confirmation.value).toBeNull();
    api.getReservations.mockResolvedValue({
      reservations: [{ ...reservation, date: "2030-01-02" }],
      page: pageOf([{ ...reservation, date: "2030-01-02" }]),
    });

    await page.saveDate("2030-01-02");

    expect(api.updateWishlistReservationDate).toHaveBeenCalledExactlyOnceWith(
      "i1",
      "r1",
      "2030-01-02",
    );
    expect(page.items.value[0]?.date).toBe("2030-01-02");
    expect(api.getReservations).toHaveBeenCalledTimes(2);
    expect(page.modal.value).toBeNull();
    scope.stop();
  });

  it("confirms and cancels reservations after asking and reloads each time", async () => {
    const { page, ids, scope } = await open();

    api.getReservations.mockResolvedValueOnce({
      reservations: [reservation, expired],
      page: pageOf([reservation, expired]),
    });
    page.modal.value = { type: "confirm", item: pending };
    expect(page.confirmation.value?.danger).toBe(false);
    await page.submitAction();
    expect(ids()).toEqual(["r1", "r3"]);

    api.getReservations.mockResolvedValueOnce({ reservations: [expired], page: pageOf([expired]) });
    page.modal.value = { type: "cancel", item: reservation };
    expect(page.confirmation.value?.danger).toBe(true);
    await page.submitAction();
    expect(ids()).toEqual(["r3"]);

    expect(api.confirmWishlistReservation).toHaveBeenCalledExactlyOnceWith("i2", "r2");
    expect(api.cancelWishlistReservation).toHaveBeenCalledExactlyOnceWith("i1", "r1");
    expect(api.getReservations).toHaveBeenCalledTimes(3);
    scope.stop();
  });

  it("does nothing when the open modal does not match the action", async () => {
    const { page, scope } = await open();

    expect(page.saveDate("2030-01-02")).toBeUndefined();
    expect(page.submitAction()).toBeUndefined();

    expect(api.updateWishlistReservationDate).not.toHaveBeenCalled();
    expect(api.confirmWishlistReservation).not.toHaveBeenCalled();
    expect(api.cancelWishlistReservation).not.toHaveBeenCalled();
    scope.stop();
  });
});
