import { flushPromises } from "@vue/test-utils";
import { effectScope, nextTick, ref } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mergeList, PAGE_SIZE, usePagedResource } from "./usePagedResource";
import type { PageInfo } from "../lib/gifter";

const mocks = vi.hoisted(() => ({
  withFeedback: vi.fn(<T>(request: Promise<T>, ...rest: string[]) => (void rest, request)),
}));
vi.mock("../services/api", () => ({ withFeedback: mocks.withFeedback }));

type Response = { items: number[]; page: PageInfo };
const total = 120;
const fetchPage = vi.fn(
  async (_signal: AbortSignal, source: string, { limit = PAGE_SIZE, offset = 0 } = {}) => ({
    items: Array.from(
      { length: Math.max(0, Math.min(limit, total - offset)) },
      (_, index) => offset + index,
    ).map((n) => (source === "b" ? -n : n)),
    page: { total, limit, offset },
  }),
);

function open(source = ref("a")) {
  const scope = effectScope();
  const list = scope.run(() =>
    usePagedResource<Response, string>(fetchPage, {
      errorKey: "toast.friendsError",
      source: () => source.value,
      merge: mergeList("items"),
    }),
  )!;
  return { list, scope, source };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("usePagedResource", () => {
  it("loads the first page", async () => {
    const { list, scope } = open();
    await flushPromises();

    expect(list.data.value?.items).toHaveLength(PAGE_SIZE);
    expect(fetchPage).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), "a", {
      limit: PAGE_SIZE,
      offset: 0,
    });
    scope.stop();
  });

  it("appends the next page and keeps the total", async () => {
    const { list, scope } = open();
    await flushPromises();

    await list.loadMore();

    expect(list.data.value?.items).toEqual(Array.from({ length: 100 }, (_, n) => n));
    expect(list.data.value?.page.total).toBe(total);
    expect(fetchPage).toHaveBeenLastCalledWith(expect.any(AbortSignal), "a", {
      limit: PAGE_SIZE,
      offset: PAGE_SIZE,
    });
    expect(list.loadingMore.value).toBe(false);
    scope.stop();
  });

  it("asks for one page at a time", async () => {
    const { list, scope } = open();
    await flushPromises();

    await Promise.all([list.loadMore(), list.loadMore()]);

    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(list.data.value?.items).toHaveLength(100);
    scope.stop();
  });

  it("loads again every page on screen after a write", async () => {
    const { list, scope } = open();
    await flushPromises();
    await list.loadMore();
    fetchPage.mockClear();

    await list.refresh();

    expect(fetchPage.mock.calls.map(([, , page]) => page)).toEqual([
      { limit: PAGE_SIZE, offset: 0 },
      { limit: PAGE_SIZE, offset: PAGE_SIZE },
    ]);
    expect(list.data.value?.items).toHaveLength(100);
    await list.loadMore();
    expect(list.data.value?.items).toHaveLength(total);
    scope.stop();
  });

  it("starts from the first page again when the source changes", async () => {
    const { list, scope, source } = open();
    await flushPromises();
    await list.loadMore();
    fetchPage.mockClear();

    source.value = "b";
    await nextTick();
    await flushPromises();

    expect(fetchPage.mock.calls.map(([, name, page]) => [name, page])).toEqual([
      ["b", { limit: PAGE_SIZE, offset: 0 }],
    ]);
    expect(list.data.value?.items).toHaveLength(PAGE_SIZE);
    scope.stop();
  });

  it("drops a page that arrives after the list was replaced", async () => {
    const { list, scope, source } = open();
    await flushPromises();
    let finish: () => void = () => {};
    fetchPage.mockImplementationOnce(
      (_signal, name) =>
        new Promise((resolve) => {
          finish = () => resolve({ items: [999], page: { total, limit: PAGE_SIZE, offset: 50 } });
          void name;
        }),
    );
    const pending = list.loadMore();

    source.value = "b";
    await nextTick();
    await flushPromises();
    finish();
    await pending;

    expect(list.data.value?.items).not.toContain(999);
    expect(list.data.value?.items).toHaveLength(PAGE_SIZE);
    scope.stop();
  });

  it("keeps the pages it has when the next one fails", async () => {
    const { list, scope } = open();
    await flushPromises();
    fetchPage.mockRejectedValueOnce(new Error("offline"));

    await list.loadMore();

    expect(list.data.value?.items).toHaveLength(PAGE_SIZE);
    expect(list.failed.value).toBe(false);
    expect(list.loadingMore.value).toBe(false);
    expect(mocks.withFeedback).toHaveBeenLastCalledWith(expect.any(Promise), "toast.friendsError");
    await list.loadMore();
    expect(list.data.value?.items).toHaveLength(100);
    scope.stop();
  });
});
