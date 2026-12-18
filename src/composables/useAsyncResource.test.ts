import { effectScope, nextTick, ref } from "vue";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { useAsyncResource } from "./useAsyncResource";

describe("useAsyncResource", () => {
  it("loads right away and exposes loading and data", async () => {
    const loader = vi.fn(() => Promise.resolve("first"));
    const { data, loading, failed } = useAsyncResource(loader, { errorKey: "toast.historyError" });
    expect(loading.value).toBe(true);

    await flushPromises();

    expect([data.value, loading.value, failed.value]).toEqual(["first", false, false]);
    expect(loader).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), undefined);
  });

  it("repeats the request on reload and keeps the data when it fails", async () => {
    const loader = vi.fn<() => Promise<string>>().mockResolvedValueOnce("first");
    loader.mockRejectedValueOnce(new Error("offline"));
    const { data, loading, failed, reload } = useAsyncResource(loader, {
      errorKey: "toast.historyError",
    });
    await flushPromises();

    await reload();

    expect([data.value, loading.value, failed.value]).toEqual(["first", false, true]);
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("loads again when the source changes and keeps the data meanwhile", async () => {
    const source = ref("a");
    let finish: () => void = () => {};
    const loader = vi.fn((_: AbortSignal, value: string) =>
      value === "a"
        ? Promise.resolve(value)
        : new Promise<string>((resolve) => (finish = () => resolve(value))),
    );
    const { data, loading } = useAsyncResource(loader, {
      errorKey: "toast.historyError",
      source: () => source.value,
    });
    await flushPromises();

    source.value = "b";
    await nextTick();
    expect([data.value, loading.value]).toEqual(["a", true]);
    finish();
    await flushPromises();

    expect([data.value, loading.value]).toEqual(["b", false]);
    expect(loader.mock.calls).toEqual([
      [expect.any(AbortSignal), "a"],
      [expect.any(AbortSignal), "b"],
    ]);
  });

  it("drops the data of the previous source when asked to", async () => {
    const source = ref("a");
    const { data } = useAsyncResource(
      (_, value: string) =>
        value === "a" ? Promise.resolve(value) : new Promise<string>(() => {}),
      { errorKey: "toast.historyError", source: () => source.value, clearOnChange: true },
    );
    await flushPromises();
    expect(data.value).toBe("a");

    source.value = "b";
    await nextTick();

    expect(data.value).toBeNull();
  });

  it("ignores a slower, outdated request", async () => {
    let finishSlow: (value: string) => void = () => {};
    const loader = vi
      .fn<() => Promise<string>>()
      .mockReturnValueOnce(new Promise((resolve) => (finishSlow = resolve)))
      .mockResolvedValueOnce("new");
    const { data, reload } = useAsyncResource(loader, { errorKey: "toast.historyError" });

    await reload();
    finishSlow("old");
    await flushPromises();

    expect(data.value).toBe("new");
    expect(loader).toHaveBeenCalledTimes(2);
  });
});

describe("useAsyncResource refresh", () => {
  it("keeps the data on screen until the new data arrives", async () => {
    let finish: (value: string) => void = () => {};
    const loader = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce("old")
      .mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
    const { data, loading, refresh } = useAsyncResource(loader, { errorKey: "toast.historyError" });
    await flushPromises();

    const refreshed = refresh();
    expect([data.value, loading.value]).toEqual(["old", false]);
    finish("new");
    await refreshed;

    expect(data.value).toBe("new");
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("reports a failed refresh without replacing the data", async () => {
    const feedback = vi.spyOn(await import("../services/api"), "withFeedback");
    const loader = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce("old")
      .mockRejectedValueOnce(new Error("offline"));
    const { data, failed, refresh } = useAsyncResource(loader, { errorKey: "toast.historyError" });
    await flushPromises();

    await refresh();

    expect([data.value, failed.value]).toEqual(["old", false]);
    expect(feedback).toHaveBeenCalledTimes(2);
    expect(feedback).toHaveBeenLastCalledWith(expect.any(Promise), "toast.historyError");
  });

  it("behaves like a load when there is no data on screen yet", async () => {
    const loader = vi.fn(() => Promise.reject(new Error("offline")));
    const { loading, failed, refresh } = useAsyncResource(loader, {
      errorKey: "toast.historyError",
    });

    await refresh();

    expect([loading.value, failed.value]).toEqual([false, true]);
    expect(loader).toHaveBeenCalledTimes(2);
  });
});

describe("useAsyncResource error reporting", () => {
  it("reports a failed load with the given message key", async () => {
    const feedback = vi.spyOn(await import("../services/api"), "withFeedback");
    const { failed } = useAsyncResource(() => Promise.reject(new Error("offline")), {
      errorKey: "toast.historyError",
    });

    await flushPromises();

    expect(feedback).toHaveBeenCalledExactlyOnceWith(expect.any(Promise), "toast.historyError");
    expect(failed.value).toBe(true);
  });
});

describe("useAsyncResource cancellation", () => {
  it("cancels the request of an outdated load", async () => {
    const signals: AbortSignal[] = [];
    const { data, failed, reload } = useAsyncResource(
      (signal) => {
        signals.push(signal);
        if (signals.length > 1) return Promise.resolve("new");
        return new Promise<string>((_, reject) =>
          signal.addEventListener("abort", () => reject(new DOMException("", "AbortError"))),
        );
      },
      { errorKey: "toast.historyError" },
    );

    await reload();
    await flushPromises();

    expect(signals.map((signal) => signal.aborted)).toEqual([true, false]);
    expect([data.value, failed.value]).toEqual(["new", false]);
  });

  it("cancels a running request when its scope ends", () => {
    const scope = effectScope();
    let received: AbortSignal | undefined;

    scope.run(() =>
      useAsyncResource(
        (signal) => {
          received = signal;
          return new Promise<string>(() => {});
        },
        { errorKey: "toast.historyError" },
      ),
    );
    expect(received?.aborted).toBe(false);

    scope.stop();

    expect(received?.aborted).toBe(true);
  });

  it("sends no request once its scope has ended", async () => {
    const loader = vi.fn(() => Promise.resolve("first"));
    const scope = effectScope();
    const resource = scope.run(() => useAsyncResource(loader, { errorKey: "toast.historyError" }))!;
    await flushPromises();
    scope.stop();

    await resource.refresh();
    await resource.reload();

    expect(loader).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), undefined);
    expect(resource.data.value).toBe("first");
  });
});
