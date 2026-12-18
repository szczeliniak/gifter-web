import { beforeEach, describe, expect, it, vi } from "vitest";

const user = { id: "1", name: "Alex", color: "PEACH" as const };
const key = "gifter.session.v2";

const openSession = async () => (await import("./useSession")).useSession();

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});

describe("useSession", () => {
  it("stores a new session and removes it on sign out", async () => {
    const session = await openSession();

    expect(session.startSession("token", user)).toBe(true);
    expect(session.currentUser.value).toEqual(user);
    expect(session.getToken()).toBe("token");
    expect(JSON.parse(localStorage.getItem(key) ?? "null")).toEqual({ token: "token", user });

    session.signOut();
    expect(session.signedIn.value).toBe(false);
    expect(session.getToken()).toBeNull();
    expect(localStorage.getItem(key)).toBeNull();
  });

  it("ignores a session saved with lowercase colors", async () => {
    const old = { token: "token", user: { ...user, color: "peach" } };
    localStorage.setItem("gifter.session", JSON.stringify(old));

    const session = await openSession();

    expect(session.signedIn.value).toBe(false);
  });

  it("takes over a new name and color, keeping the token and nothing else", async () => {
    const session = await openSession();
    session.startSession("token", user);
    const profile = { id: "1", name: "Alex Kim", color: "BLUE" as const, bio: "Likes plants" };

    expect(session.updateUser(profile)).toBe(true);

    const changed = { id: "1", name: "Alex Kim", color: "BLUE" };
    expect(session.currentUser.value).toEqual(changed);
    expect(JSON.parse(localStorage.getItem(key) ?? "null")).toEqual({
      token: "token",
      user: changed,
    });
  });

  it("ignores the profile of someone else, and any profile when signed out", async () => {
    const session = await openSession();
    expect(session.updateUser(user)).toBe(false);
    expect(localStorage.getItem(key)).toBeNull();

    session.startSession("token", user);
    expect(session.updateUser({ ...user, id: "2", name: "Mia" })).toBe(false);
    expect(session.currentUser.value).toEqual(user);
  });

  it("restores a stored session", async () => {
    localStorage.setItem(key, JSON.stringify({ token: "token", user }));

    expect((await openSession()).currentUser.value).toEqual(user);
  });

  it.each(["not json", '{"token":"t"}', '{"user":{}}'])("ignores %s", async (stored) => {
    localStorage.setItem(key, stored);

    expect((await openSession()).signedIn.value).toBe(false);
  });

  it("stays signed out when the session cannot be saved", async () => {
    const session = await openSession();
    // Stubbed as a whole: a spy on the storage of happy-dom is not restored after the test.
    const setItem = vi.fn(() => {
      throw new Error("quota");
    });
    vi.stubGlobal("localStorage", { getItem: () => null, setItem, removeItem: () => {} });

    expect(session.startSession("token", user)).toBe(false);
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(session.signedIn.value).toBe(false);
  });

  it("tells an expired session from a sign out", async () => {
    const session = await openSession();
    session.startSession("token", user);

    session.expireSession();
    expect([session.signedIn.value, session.expired.value]).toEqual([false, true]);
    expect(localStorage.getItem(key)).toBeNull();

    session.startSession("token", user);
    expect(session.expired.value).toBe(false);

    session.signOut();
    expect(session.expired.value).toBe(false);
  });

  it("follows a sign out in another tab", async () => {
    const session = await openSession();
    expect(session.startSession("token", user)).toBe(true);

    localStorage.removeItem(key);
    window.dispatchEvent(new Event("storage"));

    expect(session.signedIn.value).toBe(false);
  });
});
