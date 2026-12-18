import { readonly, ref, shallowRef } from "vue";

const message = ref("");
const type = ref<"success" | "error">("success");
const host = shallowRef<HTMLElement | null>(null);
let hideTimer: ReturnType<typeof setTimeout> | undefined;

export const toastMessage = readonly(message);
export const toastType = readonly(type);
/** Where toasts are rendered instead of the body while a modal dialog is open. */
export const toastHost = readonly(host);

export function setToastHost(element: HTMLElement | null) {
  host.value = element;
}

// An error asks the user to do something, so it stays long enough to be read.
const duration = { success: 3200, error: 8000 };

function showToast(text: string, kind: "success" | "error") {
  message.value = text;
  type.value = kind;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => (message.value = ""), duration[kind]);
}

export function showSuccess(text: string) {
  showToast(text, "success");
}

export function showError(text: string) {
  showToast(text, "error");
}
