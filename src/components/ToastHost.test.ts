import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setToastHost, showError, showSuccess } from "../lib/toast";
import ToastHost from "./ToastHost.vue";

afterEach(() => vi.useRealTimers());

describe("ToastHost", () => {
  it("keeps both live regions on the page and fills the one matching the message", async () => {
    vi.useFakeTimers();
    const host = mount(ToastHost, { attachTo: document.body });
    const region = (role: string) => document.querySelector(`[role="${role}"]`);
    expect(region("status")?.textContent).toBe("");
    expect(region("alert")?.textContent).toBe("");

    showSuccess("Saved");
    await nextTick();
    expect(region("status")?.textContent?.trim()).toBe("Saved");
    expect(region("alert")?.textContent).toBe("");

    showError("Failed");
    await nextTick();
    expect(region("status")?.textContent).toBe("");
    expect(region("alert")?.textContent?.trim()).toBe("Failed");

    vi.advanceTimersByTime(8000);
    await nextTick();
    expect(region("alert")?.textContent).toBe("");
    host.unmount();
  });

  it("moves into the open dialog and back to the page", async () => {
    vi.useFakeTimers();
    const host = mount(ToastHost, { attachTo: document.body });
    const dialog = document.body.appendChild(document.createElement("dialog"));
    const alert = () => document.querySelector('[role="alert"]');

    showError("Failed");
    await nextTick();
    expect(alert()?.parentElement).toBe(document.body);

    setToastHost(dialog);
    await nextTick();
    expect(alert()?.parentElement).toBe(dialog);
    expect(alert()?.textContent?.trim()).toBe("Failed");

    setToastHost(null);
    await nextTick();
    expect(alert()?.parentElement).toBe(document.body);

    host.unmount();
    dialog.remove();
  });
});
