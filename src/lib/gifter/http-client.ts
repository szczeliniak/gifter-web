import type {
  DashboardResponse,
  FriendRequestsResponse,
  GiftsResponse,
  FriendsResponse,
  RegisterRequest,
  ReservationFilter,
  ReservationsResponse,
  UpdateWishlistItemRequest,
  CreateWishlistItemRequest,
  WishlistItemsResponse,
  LoginResponse,
  MyWishlistResponse,
  UserProfile,
  UpdateUserRequest,
  PageParams,
} from "./types";

const baseUrl = "/api";

export function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError";
}

export type ErrorCode = "WRONG_PASSWORD";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code?: ErrorCode,
    readonly retryAfter?: number,
  ) {
    super(`HTTP request failed with status ${status}`);
    this.name = "HttpError";
  }
}

async function readErrorCode(response: Response): Promise<ErrorCode | undefined> {
  try {
    const body = (await response.json()) as { code?: unknown };
    return body.code === "WRONG_PASSWORD" ? body.code : undefined;
  } catch {
    return undefined;
  }
}

function readRetryAfter(response: Response): number | undefined {
  const seconds = Number(response.headers.get("Retry-After"));
  return Number.isInteger(seconds) && seconds > 0 ? seconds : undefined;
}

function pageQuery({ limit, offset }: PageParams = {}) {
  const parts: string[] = [];
  if (limit !== undefined) parts.push(`limit=${limit}`);
  if (offset !== undefined) parts.push(`offset=${offset}`);
  return parts;
}

function withQuery(resource: string, parts: string[]) {
  return parts.length ? `${resource}?${parts.join("&")}` : resource;
}

export const rejectedTokenStatuses = [400, 404, 410] as const;

export async function expectStatus<T, F>(
  request: Promise<T>,
  statuses: readonly number[],
  fallback: F,
): Promise<T | F> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof HttpError && statuses.includes(error.status)) return fallback;
    throw error;
  }
}

type SendOptions = {
  body?: object | undefined;
  headers?: Record<string, string>;
  signal?: AbortSignal | undefined;
};

async function send(
  method: string,
  resource: string,
  { body, headers = {}, signal }: SendOptions = {},
) {
  const init: RequestInit = { method, headers };
  if (signal) init.signal = signal;
  if (body) {
    init.headers = { ...headers, "Content-Type": "application/json" };
    init.body = JSON.stringify(body);
  }
  const response = await fetch(`${baseUrl}/${resource}`, init);
  if (!response.ok) {
    throw new HttpError(response.status, await readErrorCode(response), readRetryAfter(response));
  }
  return response;
}

const id = encodeURIComponent;

export class HttpGifterClient {
  constructor(private readonly getToken: () => string | null) {}

  private async request(method: string, resource: string, body?: object, signal?: AbortSignal) {
    const token = this.getToken();
    if (!token) throw new HttpError(401);
    return send(method, resource, {
      body,
      headers: { Authorization: `Bearer ${token}` },
      signal,
    });
  }

  private async get<T>(resource: string, signal?: AbortSignal): Promise<T> {
    const response = await this.request("GET", resource, undefined, signal);
    return (await response.json()) as T;
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await send("POST", "auth/login", { body: { email, password } });
    const result = (await response.json()) as Partial<LoginResponse>;
    if (!result.token || !result.user) throw new Error("Invalid login response payload");
    return { token: result.token, user: result.user };
  }

  async logout() {
    await this.request("POST", "auth/logout");
  }

  async register(input: RegisterRequest) {
    await send("POST", "auth/register", { body: input });
  }

  async verifyEmail(token: string, signal?: AbortSignal) {
    await send("POST", "auth/verify-email", { body: { token }, signal });
  }

  async resendVerification(email: string) {
    await send("POST", "auth/resend-verification", { body: { email } });
  }

  async requestPasswordReset(email: string) {
    await send("POST", "auth/forgot-password", { body: { email } });
  }

  async resetPassword(token: string, password: string) {
    await send("POST", "auth/reset-password", { body: { token, password } });
  }

  getUser(userId: string, signal?: AbortSignal) {
    return this.get<UserProfile>(`users/${id(userId)}`, signal);
  }

  async updateUser(userId: string, input: UpdateUserRequest) {
    await this.request("PUT", `users/${id(userId)}`, input);
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    await this.request("PUT", `users/${id(userId)}/password`, { currentPassword, newPassword });
  }

  async deleteAccount(userId: string, password: string) {
    await this.request("DELETE", `users/${id(userId)}`, { password });
  }

  getDashboard(signal?: AbortSignal) {
    return this.get<DashboardResponse>("dashboard", signal);
  }

  getFriends(signal?: AbortSignal, page?: PageParams) {
    return this.get<FriendsResponse>(withQuery("friends", pageQuery(page)), signal);
  }

  async removeFriend(userId: string) {
    await this.request("DELETE", `friends/${id(userId)}`);
  }

  getFriendRequests(signal?: AbortSignal, page?: PageParams) {
    return this.get<FriendRequestsResponse>(withQuery("friends/requests", pageQuery(page)), signal);
  }

  async createFriendRequest(email: string) {
    await this.request("POST", "friends/requests", { email });
  }

  async acceptFriendRequest(requestId: string) {
    await this.request("PUT", `friends/requests/${id(requestId)}`);
  }

  async resendFriendRequest(requestId: string) {
    await this.request("POST", `friends/requests/${id(requestId)}/resend`);
  }

  async deleteFriendRequest(requestId: string) {
    await this.request("DELETE", `friends/requests/${id(requestId)}`);
  }

  getGifts(signal?: AbortSignal, page?: PageParams) {
    return this.get<GiftsResponse>(withQuery("gifts", pageQuery(page)), signal);
  }

  getReservations(filter: ReservationFilter, signal?: AbortSignal, page?: PageParams) {
    return this.get<ReservationsResponse>(
      withQuery("reservations", [`status=${filter}`, ...pageQuery(page)]),
      signal,
    );
  }

  getMyWishlist(signal?: AbortSignal, page?: PageParams) {
    return this.get<MyWishlistResponse>(withQuery("wishlist-items/mine", pageQuery(page)), signal);
  }

  getWishlist(userId: string, signal?: AbortSignal, page?: PageParams) {
    return this.get<WishlistItemsResponse>(
      withQuery("wishlist-items", [`userId=${id(userId)}`, ...pageQuery(page)]),
      signal,
    );
  }

  async createWishlistItem(input: CreateWishlistItemRequest) {
    await this.request("POST", "wishlist-items", input);
  }

  async updateWishlistItem(itemId: string, fields: UpdateWishlistItemRequest) {
    await this.request("PUT", `wishlist-items/${id(itemId)}`, fields);
  }

  async deleteWishlistItem(itemId: string) {
    await this.request("DELETE", `wishlist-items/${id(itemId)}`);
  }

  async reserveWishlistItem(itemId: string, date: string) {
    await this.request("POST", `wishlist-items/${id(itemId)}/reservations`, { date });
  }

  async updateWishlistReservationDate(itemId: string, reservationId: string, date: string) {
    await this.request("PUT", `wishlist-items/${id(itemId)}/reservations/${id(reservationId)}`, {
      date,
    });
  }

  async cancelWishlistReservation(itemId: string, reservationId: string) {
    await this.request("DELETE", `wishlist-items/${id(itemId)}/reservations/${id(reservationId)}`);
  }

  async confirmWishlistReservation(itemId: string, reservationId: string) {
    await this.request(
      "PUT",
      `wishlist-items/${id(itemId)}/reservations/${id(reservationId)}/confirm`,
    );
  }
}
