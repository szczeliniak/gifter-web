import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import HistoryView from "./HistoryView.vue";
import { pageOf } from "../lib/gifter/testing";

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
      page: pageOf([gift("1", "GIVEN", "Book"), gift("2", "RECEIVED", "Scarf")]),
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

  it("loads the next page of the history below the first", async () => {
    mocks.getGifts
      .mockResolvedValueOnce({
        gifts: [gift("1", "GIVEN", "Book")],
        page: { total: 2, limit: 50, offset: 0 },
      })
      .mockResolvedValueOnce({
        gifts: [gift("2", "RECEIVED", "Scarf")],
        page: { total: 2, limit: 50, offset: 50 },
      });
    const view = mount(HistoryView);
    await flushPromises();
    expect(view.text()).not.toContain("Scarf");

    await view
      .findAll("button")
      .find((button) => button.text() === "Load more")!
      .trigger("click");
    await flushPromises();

    expect(view.text()).toContain("Scarf");
    expect(view.text()).not.toContain("Load more");
    expect(mocks.getGifts).toHaveBeenLastCalledWith(expect.any(AbortSignal), {
      limit: 50,
      offset: 50,
    });
  });
});
