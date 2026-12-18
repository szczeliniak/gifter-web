import { beforeEach, describe, expect, it, vi } from "vitest";
import { useMutation } from "./useMutation";

const mocks = vi.hoisted(() => ({ withFeedback: vi.fn() }));
vi.mock("../services/api", () => ({ withFeedback: mocks.withFeedback }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.withFeedback.mockImplementation((request: Promise<unknown>) => request);
});

describe("useMutation", () => {
  it("reports through withFeedback and passes the result to onSuccess", async () => {
    const { mutate } = useMutation();
    const request = vi.fn(() => Promise.resolve({ id: "w2" }));
    const onSuccess = vi.fn();

    await mutate({
      request,
      errorKey: "toast.saveGiftError",
      successKey: "toast.giftAdded",
      onSuccess,
    });

    expect(request).toHaveBeenCalledTimes(1);
    expect(mocks.withFeedback).toHaveBeenCalledExactlyOnceWith(
      expect.any(Promise),
      "toast.saveGiftError",
      "toast.giftAdded",
    );
    expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ id: "w2" });
  });

  it("skips onSuccess without logging when the request fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { busy, mutate } = useMutation();
    const onSuccess = vi.fn();

    await expect(
      mutate({
        request: () => Promise.reject(new Error("offline")),
        errorKey: "toast.saveGiftError",
        onSuccess,
      }),
    ).resolves.toBeUndefined();

    expect(mocks.withFeedback).toHaveBeenCalledTimes(1);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
    expect(busy.value).toBe(false);
  });

  it("logs a failing onSuccess and becomes available again", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { busy, mutate } = useMutation();
    const error = new Error("bug");

    await expect(
      mutate({
        request: () => Promise.resolve(1),
        errorKey: "toast.saveGiftError",
        onSuccess: () => {
          throw error;
        },
      }),
    ).resolves.toBeUndefined();

    expect(log).toHaveBeenCalledExactlyOnceWith(error);
    expect(busy.value).toBe(false);
  });

  it("ignores a second mutation while one is pending", async () => {
    const { busy, mutate } = useMutation();
    let finish: () => void = () => {};
    const first = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const second = vi.fn(() => Promise.resolve());

    const pending = mutate({ request: first, errorKey: "toast.saveGiftError" });
    await mutate({ request: second, errorKey: "toast.saveGiftError" });
    expect(busy.value).toBe(true);
    finish();
    await pending;

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();
    expect(busy.value).toBe(false);
  });
});
