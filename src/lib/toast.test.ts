import { afterEach, describe, expect, it, vi } from "vitest";
import { setToastHost, showError, showSuccess, toastHost, toastMessage, toastType } from "./toast";

afterEach(() => vi.useRealTimers());

describe("toast", () => {
  it("shows a message with its type and hides it after a few seconds", () => {
    vi.useFakeTimers();

    showError("Failed");
    expect(toastMessage.value).toBe("Failed");
    expect(toastType.value).toBe("error");

    vi.advanceTimersByTime(7999);
    expect(toastMessage.value).toBe("Failed");
    vi.advanceTimersByTime(1);
    expect(toastMessage.value).toBe("");
  });

  it("restarts the timer when a newer message replaces the current one", () => {
    vi.useFakeTimers();

    showError("Failed");
    vi.advanceTimersByTime(3000);
    showSuccess("Saved");
    vi.advanceTimersByTime(3000);

    expect(toastMessage.value).toBe("Saved");
    expect(toastType.value).toBe("success");
    vi.advanceTimersByTime(200);
    expect(toastMessage.value).toBe("");
  });

  it("renders in the host element that was set", () => {
    const element = document.createElement("dialog");

    setToastHost(element);
    expect(toastHost.value).toBe(element);

    setToastHost(null);
    expect(toastHost.value).toBeNull();
  });

  it("hides a success sooner than an error", () => {
    vi.useFakeTimers();

    showSuccess("Saved");

    vi.advanceTimersByTime(3199);
    expect(toastMessage.value).toBe("Saved");
    vi.advanceTimersByTime(1);
    expect(toastMessage.value).toBe("");
  });
});
