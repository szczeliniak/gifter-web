import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toastHost } from "../lib/toast";
import BaseDialog from "./BaseDialog.vue";

const mounted: VueWrapper[] = [];
function open(busy: boolean) {
  const wrapper = mount(BaseDialog, {
    attachTo: document.body,
    props: { title: "Title", description: "Description", busy },
    global: { stubs: { teleport: true } },
  });
  mounted.push(wrapper);
  return wrapper;
}

afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()));

describe("BaseDialog", () => {
  it("opens as a modal and hosts toasts until it is removed", () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, "showModal");

    const dialog = open(false);
    expect(showModal).toHaveBeenCalledTimes(1);
    expect(toastHost.value).toBe(dialog.get("dialog").element);

    dialog.unmount();
    mounted.length = 0;
    expect(toastHost.value).toBeNull();
  });

  it("is named by its title and described by its description", () => {
    const dialog = open(false);
    const element = dialog.get("dialog");

    expect(dialog.get(`[id="${element.attributes("aria-labelledby")}"]`).text()).toBe("Title");
    expect(dialog.get(`[id="${element.attributes("aria-describedby")}"]`).text()).toBe(
      "Description",
    );
  });

  it("returns focus to the element that opened it", () => {
    const opener = document.body.appendChild(document.createElement("button"));
    opener.focus();
    const dialog = open(false);
    dialog.get<HTMLButtonElement>("button").element.focus();

    dialog.unmount();
    mounted.length = 0;

    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it("asks to close from the button, the backdrop, Escape and a cancel request", async () => {
    const dialog = open(false);

    await dialog.get("dialog button").trigger("click");
    await dialog.get("dialog").trigger("click");
    await dialog.get("dialog").trigger("keydown", { key: "Escape" });
    await dialog.get("dialog").trigger("cancel");

    expect(dialog.emitted("close")).toHaveLength(4);
  });

  it("ignores a click inside the dialog", async () => {
    const dialog = open(false);

    await dialog.get("h2").trigger("click");

    expect(dialog.emitted("close")).toBeUndefined();
  });

  it("stays open while a write is pending", async () => {
    const dialog = open(true);

    await dialog.get("dialog").trigger("click");
    await dialog.get("dialog").trigger("keydown", { key: "Escape" });
    await dialog.get("dialog").trigger("cancel");

    expect(dialog.emitted("close")).toBeUndefined();
  });

  it("reopens if the browser closes it during a write", async () => {
    const dialog = open(true);
    const showModal = vi.spyOn(HTMLDialogElement.prototype, "showModal");

    await dialog.get("dialog").trigger("close");

    expect(showModal).toHaveBeenCalledTimes(1);
    expect(dialog.emitted("close")).toBeUndefined();
  });
});
