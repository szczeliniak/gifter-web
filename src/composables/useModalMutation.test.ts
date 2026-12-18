import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useModalMutation } from "./useModalMutation";

const mocks = vi.hoisted(() => ({ withFeedback: vi.fn() }));
vi.mock("../services/api", () => ({ withFeedback: mocks.withFeedback }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.withFeedback.mockImplementation((request: Promise<unknown>) => request);
});

const write = (request: () => Promise<unknown> = () => Promise.resolve()) => ({
  request,
  errorKey: "toast.saveGiftError" as const,
});

describe("useModalMutation", () => {
  it("reloads the data, then closes the modal", async () => {
    const reload = vi.fn(() => expect(modal.value).toBe("dialog"));
    const { modal, mutate } = useModalMutation<string>(reload);
    modal.value = "dialog";

    await mutate(write());

    expect(reload).toHaveBeenCalledExactlyOnceWith();
    expect(modal.value).toBeNull();
    expect(mocks.withFeedback).toHaveBeenCalledExactlyOnceWith(
      expect.any(Promise),
      "toast.saveGiftError",
      undefined,
    );
  });

  it("keeps the modal open and reloads nothing when the request fails", async () => {
    const reload = vi.fn();
    const { modal, mutate } = useModalMutation<string>(reload);
    modal.value = "dialog";

    await mutate(write(() => Promise.reject(new Error("offline"))));

    expect(modal.value).toBe("dialog");
    expect(reload).not.toHaveBeenCalled();
  });

  it("leaves a modal opened while the request was pending", async () => {
    const reload = vi.fn();
    const { modal, mutate } = useModalMutation<string>(reload);
    let finish: () => void = () => {};
    modal.value = "delete";
    const pending = mutate(write(() => new Promise<void>((resolve) => (finish = resolve))));

    modal.value = "add";
    finish();
    await pending;

    expect(reload).toHaveBeenCalledExactlyOnceWith();
    expect(modal.value).toBe("add");
  });

  it("stays busy and open until the new data arrives", async () => {
    let finish: () => void = () => {};
    const reload = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const { modal, busy, mutate } = useModalMutation<string>(reload);
    modal.value = "dialog";

    const pending = mutate(write());
    await flushPromises();

    expect([busy.value, modal.value]).toEqual([true, "dialog"]);
    finish();
    await pending;
    expect([busy.value, modal.value]).toEqual([false, null]);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
});
