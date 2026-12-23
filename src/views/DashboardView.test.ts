import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StatCard from "../components/StatCard.vue";
import DashboardView from "./DashboardView.vue";

const mocks = vi.hoisted(() => ({ getDashboard: vi.fn() }));
vi.mock("../services/api", () => ({
  api: { getDashboard: mocks.getDashboard },
  withFeedback: <T>(request: Promise<T>) => request,
}));
vi.mock("../composables/useSession", () => ({
  useSession: () => ({ currentUser: { value: { id: "me", name: "Alex Kim" } } }),
}));

const mia = {
  id: "u2",
  name: "Mia",
  email: "mia@example.com",
  color: "SAGE",
  bio: "Plants",
  wishCount: 2,
};
const mountView = async () => {
  const view = mount(DashboardView, {
    global: { stubs: { RouterLink: { template: "<a><slot /></a>" } } },
  });
  await flushPromises();
  return view;
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("DashboardView", () => {
  it("greets by first name and lists friends with the counters", async () => {
    mocks.getDashboard.mockResolvedValue({
      friends: [mia],
      wishlistCount: 4,
      reservationCount: 1,
    });

    const view = await mountView();

    expect(view.get("h1").text()).toContain("Alex");
    expect(view.get("h1").text()).not.toContain("Kim");
    expect(view.text()).toContain("Mia");
    expect(view.text()).toContain("mia@example.com");
    expect(view.findAll("strong").map((value) => value.text())).toEqual(["1", "4", "1"]);
    const cards = view.findAllComponents(StatCard).map((card) => card.props());
    expect(cards.map(({ to, label }) => [to, label])).toEqual([
      [{ name: "friends" }, "Friend to celebrate"],
      [{ name: "wishlist" }, "Wishes on your list"],
      [{ name: "reservations" }, "Little surprise planned"],
    ]);
    expect(mocks.getDashboard).toHaveBeenCalledTimes(1);
  });

  it("invites to add friends when there are none", async () => {
    mocks.getDashboard.mockResolvedValue({ friends: [], wishlistCount: 0, reservationCount: 0 });

    const view = await mountView();

    expect(view.text()).not.toContain("Mia");
    expect(view.text()).toContain("Send a friend request");
  });

  it("offers a retry when loading fails", async () => {
    mocks.getDashboard.mockRejectedValueOnce(new Error("offline"));
    mocks.getDashboard.mockResolvedValueOnce({
      friends: [mia],
      wishlistCount: 0,
      reservationCount: 0,
    });
    const view = await mountView();
    expect(view.find('[role="alert"]').exists()).toBe(true);

    await view.get('[role="alert"] button').trigger("click");
    await flushPromises();

    expect(view.text()).toContain("Mia");
    expect(mocks.getDashboard).toHaveBeenCalledTimes(2);
  });
});
