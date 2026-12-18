import { readonly, shallowRef } from "vue";
import { appToday } from "../lib/gifter";

const today = shallowRef(appToday());

function refresh() {
  today.value = appToday();
}

// Shared by all users, so the page listens once. Refreshing on return catches a midnight passed in the background.
document.addEventListener("visibilitychange", refresh);
window.addEventListener("focus", refresh);

export function useToday() {
  return readonly(today);
}
