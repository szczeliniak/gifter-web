import { computed, shallowRef } from "vue";
import type { User } from "../lib/gifter";
import { readItem, removeItem, writeItem } from "../lib/storage";

type Session = { token: string; user: User };

const storageKey = "gifter.session.v2";

function isSession(value: unknown): value is Session {
  if (typeof value !== "object" || value === null) return false;

  const { token, user } = value as Record<string, unknown>;
  if (typeof token !== "string" || typeof user !== "object" || user === null) return false;

  const fields = user as Record<string, unknown>;
  return ["id", "name", "color"].every((field) => typeof fields[field] === "string");
}

function readStoredSession(): Session | null {
  try {
    const stored: unknown = JSON.parse(readItem(storageKey) ?? "null");
    return isSession(stored) ? stored : null;
  } catch {
    return null;
  }
}

const session = shallowRef(readStoredSession());
const signedIn = computed(() => session.value !== null);
const currentUser = computed(() => session.value?.user ?? null);

// Signing in or out in another tab applies here too.
window.addEventListener("storage", () => {
  session.value = readStoredSession();
});

function startSession(token: string, user: User) {
  if (!writeItem(storageKey, JSON.stringify({ token, user }))) return false;
  session.value = { token, user };
  return true;
}

/**
 * Takes over a changed name or color of the signed-in user and keeps the token. A profile may carry
 * more than the session stores, and one of anyone else is ignored.
 */
function updateUser({ id, name, color }: User) {
  if (session.value?.user.id !== id) return false;
  return startSession(session.value.token, { id, name, color });
}

function signOut() {
  session.value = null;
  // The in-memory session is cleared even when storage is unavailable.
  removeItem(storageKey);
}

function getToken() {
  return session.value?.token ?? null;
}

export function useSession() {
  return { currentUser, signedIn, startSession, updateUser, signOut, getToken };
}
