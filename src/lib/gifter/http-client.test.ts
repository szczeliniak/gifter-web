import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError, HttpGifterClient, expectStatus, rejectedTokenStatuses } from "./http-client";

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("HttpGifterClient", () => {
  it("sends the token with protected requests", async () => {
    fetchMock.mockResolvedValue(json({ friends: [] }));
    const getToken = vi.fn(() => "secret");

    await expect(new HttpGifterClient(getToken).getFriends()).resolves.toEqual({ friends: [] });

    expect(getToken).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/friends", {
      method: "GET",
      headers: { Authorization: "Bearer secret" },
    });
  });

  it("passes the abort signal to fetch", async () => {
    fetchMock.mockResolvedValue(json({ friends: [] }));
    const { signal } = new AbortController();

    await new HttpGifterClient(() => "secret").getFriends(signal);

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/friends", {
      method: "GET",
      headers: { Authorization: "Bearer secret" },
      signal,
    });
  });

  it("sends a JSON body and encodes ids", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await new HttpGifterClient(() => "secret").reserveWishlistItem("a/b", "2026-01-10");

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/wishlist-items/a%2Fb/reservations", {
      method: "POST",
      headers: { Authorization: "Bearer secret", "Content-Type": "application/json" },
      body: '{"date":"2026-01-10"}',
    });
  });

  it("rejects with 401 without calling the API when there is no token", async () => {
    await expect(new HttpGifterClient(() => null).getFriends()).rejects.toMatchObject({
      status: 401,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports the status of a failed login even when the body is not JSON", async () => {
    fetchMock.mockResolvedValue(new Response("Bad gateway", { status: 502 }));
    const getToken = vi.fn(() => null);

    const login = new HttpGifterClient(getToken).login("a@b.c", "pw");

    await expect(login).rejects.toEqual(new HttpError(502));
    expect(getToken).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"email":"a@b.c","password":"pw"}',
    });
  });

  it("registers without a token", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 201 }));
    const getToken = vi.fn(() => null);
    const input = { name: "Jane", email: "jane@example.com", password: "long-enough" };

    await new HttpGifterClient(getToken).register(input);

    expect(getToken).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  });

  it("verifies an address and asks for a new link without a token", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const getToken = vi.fn(() => null);
    const client = new HttpGifterClient(getToken);
    const headers = { "Content-Type": "application/json" };

    await client.verifyEmail("abc");
    await client.resendVerification("a@b.co");

    expect(getToken).not.toHaveBeenCalled();
    expect(fetchMock.mock.calls).toEqual([
      ["/api/auth/verify-email", { method: "POST", headers, body: '{"token":"abc"}' }],
      ["/api/auth/resend-verification", { method: "POST", headers, body: '{"email":"a@b.co"}' }],
    ]);
  });

  it("sends only the editable fields when updating an item", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    const fields = { name: "Plant", description: "Small" };

    await new HttpGifterClient(() => "secret").updateWishlistItem("w1", fields);

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/wishlist-items/w1", {
      method: "PUT",
      headers: { Authorization: "Bearer secret", "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
  });

  it("has separate addresses for the own list and another user's", async () => {
    fetchMock.mockImplementation(async () => json({ items: [], capabilities: [] }));
    const client = new HttpGifterClient(() => "secret");

    await client.getMyWishlist();
    await client.getWishlist("u 2");

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/wishlist-items/mine",
      "/api/wishlist-items?userId=u%202",
    ]);
  });

  it("addresses the reservation whose date changes", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await new HttpGifterClient(() => "secret").updateWishlistReservationDate(
      "w1",
      "r1",
      "2030-01-02",
    );

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/wishlist-items/w1/reservations/r1", {
      method: "PUT",
      headers: { Authorization: "Bearer secret", "Content-Type": "application/json" },
      body: '{"date":"2030-01-02"}',
    });
  });

  it("reads and writes a profile at the address of the user", async () => {
    const profile = { id: "u 1", name: "Alex", color: "SAGE" as const, bio: "" };
    const input = { name: "Alex", color: "BLUE" as const, bio: "Likes plants" };
    fetchMock
      .mockResolvedValueOnce(json(profile))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const client = new HttpGifterClient(() => "secret");

    await expect(client.getUser("u 1")).resolves.toEqual(profile);
    await client.updateUser("u 1", input);

    expect(fetchMock.mock.calls).toEqual([
      ["/api/users/u%201", { method: "GET", headers: { Authorization: "Bearer secret" } }],
      [
        "/api/users/u%201",
        {
          method: "PUT",
          headers: { Authorization: "Bearer secret", "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      ],
    ]);
  });

  it("resets a forgotten password without a token", async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 204 }));
    const getToken = vi.fn(() => null);
    const client = new HttpGifterClient(getToken);
    const headers = { "Content-Type": "application/json" };

    await client.requestPasswordReset("a@b.co");
    await client.resetPassword("abc", "long-enough");

    expect(getToken).not.toHaveBeenCalled();
    expect(fetchMock.mock.calls).toEqual([
      ["/api/auth/forgot-password", { method: "POST", headers, body: '{"email":"a@b.co"}' }],
      [
        "/api/auth/reset-password",
        { method: "POST", headers, body: '{"token":"abc","password":"long-enough"}' },
      ],
    ]);
  });

  it("removes a friend by the id of the user", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await new HttpGifterClient(() => "secret").removeFriend("u 1");

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/friends/u%201", {
      method: "DELETE",
      headers: { Authorization: "Bearer secret" },
    });
  });

  it("changes the password and deletes the account of the user", async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 204 }));
    const client = new HttpGifterClient(() => "secret");
    const headers = { Authorization: "Bearer secret", "Content-Type": "application/json" };

    await client.changePassword("u 1", "old-password", "new-password");
    await client.deleteAccount("u 1", "new-password");

    expect(fetchMock.mock.calls).toEqual([
      [
        "/api/users/u%201/password",
        {
          method: "PUT",
          headers,
          body: '{"currentPassword":"old-password","newPassword":"new-password"}',
        },
      ],
      ["/api/users/u%201", { method: "DELETE", headers, body: '{"password":"new-password"}' }],
    ]);
  });
});

describe("expectStatus", () => {
  it("passes the result of a successful request through", async () => {
    await expect(expectStatus(Promise.resolve("done"), [409], null)).resolves.toBe("done");
  });

  it("turns an expected status into the fallback", async () => {
    for (const status of rejectedTokenStatuses) {
      const request = Promise.reject(new HttpError(status));

      await expect(expectStatus(request, rejectedTokenStatuses, false)).resolves.toBe(false);
    }
  });

  it("keeps any other failure", async () => {
    for (const error of [new HttpError(500), new TypeError("offline")]) {
      await expect(expectStatus(Promise.reject(error), [409], null)).rejects.toBe(error);
    }
  });
});
