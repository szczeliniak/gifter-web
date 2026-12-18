import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import HistoryView from "./HistoryView.vue";

const mocks = vi.hoisted(() => ({ getGifts: vi.fn() }));
vi.mock("../services/api", () => ({
  api: { getGifts: mocks.getGifts },
  withFeedback: <T>(request: Promise<T>) => request,
}));

const gift = (id: string, direction: string, name: string) => ({
  id,
  direction,
  otherPersonName: "Mia",
  name,
  description: "",
  date: "2026-03-05",
});

describe("HistoryView", () => {
  it("splits gifts into received and given", async () => {
    mocks.getGifts.mockResolvedValue({
      gifts: [gift("1", "GIVEN", "Book"), gift("2", "RECEIVED", "Scarf")],
    });
    const view = mount(HistoryView);
    await flushPromises();

    const [received, given] = view.findAll("section");
    expect(received?.text()).toContain("Scarf");
    expect(received?.text()).not.toContain("Book");
    expect(given?.text()).toContain("Book");
    expect(given?.text()).toContain("Mar 5, 2026");
    expect(mocks.getGifts).toHaveBeenCalledTimes(1);
  });
});
