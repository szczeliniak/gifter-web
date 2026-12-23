import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { appToday } from "../lib/gifter";
import ReservationsView from "./ReservationsView.vue";
import { pageOf } from "../lib/gifter/testing";

const api = vi.hoisted(() => ({
  getReservations: vi.fn(),
  cancelWishlistReservation: vi.fn(),
  confirmWishlistReservation: vi.fn(),
}));
vi.mock("../services/api", () => ({
  api,
  withFeedback: <T>(request: Promise<T>) => request,
}));

describe("ReservationsView", () => {
  it("loads each filter from the backend and reloads the list after cancelling", async () => {
    api.getReservations.mockResolvedValue({
      reservations: [
        {
          id: "r1",
          wishlistItemId: "i1",
          name: "Mug",
          description: "",
          date: appToday(),
          status: "ACTIVE",
          capabilities: ["CAN_CHANGE_DATE", "CAN_CANCEL"],
          recipient: { name: "Emma Wilson", color: "SAGE" },
        },
      ],
      page: pageOf([
        {
          id: "r1",
          wishlistItemId: "i1",
          name: "Mug",
          description: "",
          date: appToday(),
          status: "ACTIVE",
          capabilities: ["CAN_CHANGE_DATE", "CAN_CANCEL"],
          recipient: { name: "Emma Wilson", color: "SAGE" },
        },
      ]),
    });
    const view = mount(ReservationsView, {
      global: { stubs: { teleport: true, RouterLink: true } },
    });
    await flushPromises();

    await view.get('[aria-pressed="false"]').trigger("click");
    await flushPromises();
    api.getReservations.mockResolvedValue({ reservations: [], page: pageOf([]) });
    await view.get("article button").trigger("click");
    await view.get('[data-testid="confirm"]').trigger("click");
    await flushPromises();

    expect(view.findAll("article")).toHaveLength(0);
    expect(api.cancelWishlistReservation).toHaveBeenCalledExactlyOnceWith("i1", "r1");
    expect(api.getReservations.mock.calls).toEqual([
      ["ALL", expect.any(AbortSignal), { limit: 50, offset: 0 }],
      ["ACTIVE", expect.any(AbortSignal), { limit: 50, offset: 0 }],
      ["ACTIVE", expect.any(AbortSignal), { limit: 50, offset: 0 }],
    ]);
  });

  it("confirms the handover of a pending reservation and closes the dialog", async () => {
    api.getReservations.mockResolvedValue({
      reservations: [
        {
          id: "r2",
          wishlistItemId: "i2",
          name: "Book",
          description: "",
          date: appToday(),
          status: "PENDING",
          capabilities: ["CAN_CHANGE_DATE", "CAN_CANCEL", "CAN_CONFIRM"],
          recipient: { name: "Emma Wilson", color: "SAGE" },
        },
      ],
      page: pageOf([
        {
          id: "r2",
          wishlistItemId: "i2",
          name: "Book",
          description: "",
          date: appToday(),
          status: "PENDING",
          capabilities: ["CAN_CHANGE_DATE", "CAN_CANCEL", "CAN_CONFIRM"],
          recipient: { name: "Emma Wilson", color: "SAGE" },
        },
      ]),
    });
    const view = mount(ReservationsView, {
      global: { stubs: { teleport: true, RouterLink: true } },
    });
    await flushPromises();

    api.getReservations.mockResolvedValue({ reservations: [], page: pageOf([]) });
    await view.findAll("article button")[2]!.trigger("click");
    const confirm = view.get('[data-testid="confirm"]');
    expect(confirm.classes()).not.toContain("bg-destructive");
    await confirm.trigger("click");
    await flushPromises();

    expect(api.confirmWishlistReservation).toHaveBeenCalledExactlyOnceWith("i2", "r2");
    expect(view.find("dialog").exists()).toBe(false);
    expect(view.find("article").exists()).toBe(false);
    expect(api.getReservations).toHaveBeenCalledTimes(2);
  });
});

describe("ReservationsView paging", () => {
  const reservation = (id: string) => ({
    id,
    wishlistItemId: `i-${id}`,
    name: `Gift ${id}`,
    description: "",
    date: appToday(),
    status: "ACTIVE",
    capabilities: [],
    recipient: { name: "Emma Wilson", color: "SAGE" },
  });

  it("loads the next page of the reservations of the filter", async () => {
    api.getReservations
      .mockResolvedValueOnce({
        reservations: [reservation("1")],
        page: { total: 2, limit: 50, offset: 0 },
      })
      .mockResolvedValueOnce({
        reservations: [reservation("2")],
        page: { total: 2, limit: 50, offset: 50 },
      });
    const view = mount(ReservationsView, {
      global: { stubs: { teleport: true, RouterLink: true } },
    });
    await flushPromises();
    expect(view.findAll("article")).toHaveLength(1);

    await view
      .findAll("button")
      .find((button) => button.text() === "Load more")!
      .trigger("click");
    await flushPromises();

    expect(view.findAll("article")).toHaveLength(2);
    expect(view.text()).not.toContain("Load more");
    expect(api.getReservations).toHaveBeenLastCalledWith("ALL", expect.any(AbortSignal), {
      limit: 50,
      offset: 50,
    });
  });
});
