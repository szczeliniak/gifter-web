export type WishlistItemKind = "WISH" | "SUGGESTION";
export type GiftDirection = "GIVEN" | "RECEIVED";
export type ReservationFilter = "ALL" | "ACTIVE" | "EXPIRED" | "CANCELLED";
export type ReservationStatus = "ACTIVE" | "PENDING" | "EXPIRED" | "CANCELLED";
export type Color = "SAGE" | "PEACH" | "LAVENDER" | "BLUE" | "PINK" | "MINT" | "YELLOW" | "CORAL";
export type FriendRequestsCapability = "CAN_INVITE";
export type FriendRequestReceivedCapability = "CAN_ACCEPT" | "CAN_DECLINE";
export type FriendRequestSentCapability = "CAN_CANCEL";
export type ReservationCapability = "CAN_CHANGE_DATE" | "CAN_CANCEL" | "CAN_CONFIRM";
export type FriendCapability = "CAN_REMOVE";
export type WishlistCapability = "CAN_ADD_WISH" | "CAN_SUGGEST";
export type WishlistItemCapability = "CAN_EDIT" | "CAN_DELETE" | "CAN_RESERVE";

export type PageInfo = {
  total: number;
  limit: number;
  offset: number;
};

export type PageParams = {
  limit?: number;
  offset?: number;
};

export type User = {
  id: string;
  name: string;
  color: Color;
};

export type Friend = {
  id: string;
  name: string;
  color: Color;
  bio: string;
};

export type UserProfile = {
  id: string;
  name: string;
  color: Color;
  bio: string;
};

export type UpdateUserRequest = {
  name: string;
  color: Color;
  bio: string;
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: User;
};

export type FriendRequestSent = {
  id: string;
  email: string;
  capabilities: FriendRequestSentCapability[];
};

export type FriendRequestReceived = {
  id: string;
  user: Friend;
  capabilities: FriendRequestReceivedCapability[];
};

export type ListedFriend = {
  id: string;
  name: string;
  email: string;
  color: Color;
  bio: string;
  capabilities: FriendCapability[];
};

export type FriendsResponse = {
  friends: ListedFriend[];
  page: PageInfo;
};

export type FriendRequestsResponse = {
  sent: FriendRequestSent[];
  received: FriendRequestReceived[];
  page: PageInfo;
  capabilities: FriendRequestsCapability[];
};

export type ReservationRecipient = {
  name: string;
  color: Color;
};

export type Reservation = {
  id: string;
  wishlistItemId: string;
  name: string;
  description: string;
  date: string;
  status: ReservationStatus;
  capabilities: ReservationCapability[];
  recipient: ReservationRecipient;
};

export type ReservationsResponse = {
  reservations: Reservation[];
  page: PageInfo;
};

export type DashboardFriend = {
  id: string;
  name: string;
  email: string;
  color: Color;
  bio: string;
  wishCount: number;
};

export type DashboardResponse = {
  friends: DashboardFriend[];
  wishlistCount: number;
  reservationCount: number;
};

export type WishlistItem = {
  id: string;
  name: string;
  description: string;
  kind: WishlistItemKind;
  reserved: boolean;
  capabilities: WishlistItemCapability[];
};

export type MyWishlistItem = {
  id: string;
  name: string;
  description: string;
  kind: WishlistItemKind;
  capabilities: WishlistItemCapability[];
};

export type MyWishlistResponse = {
  items: MyWishlistItem[];
  page: PageInfo;
  capabilities: WishlistCapability[];
};

export type UpdateWishlistItemRequest = {
  name: string;
  description: string;
};

export type CreateWishlistItemRequest = {
  userId: string;
  name: string;
  description: string;
  kind: WishlistItemKind;
};

export type WishlistOwner = {
  name: string;
  email: string;
  color: Color;
  bio: string;
  receivedCount: number;
  givenCount: number;
};

export type WishlistItemsResponse = {
  owner: WishlistOwner;
  items: WishlistItem[];
  page: PageInfo;
  capabilities: WishlistCapability[];
};

export type Gift = {
  id: string;
  direction: GiftDirection;
  otherPersonName: string;
  name: string;
  description: string;
  date: string;
};

export type GiftsResponse = {
  gifts: Gift[];
  page: PageInfo;
};
