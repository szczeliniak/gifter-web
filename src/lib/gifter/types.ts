export type WishlistItemKind = "WISH" | "SUGGESTION";
export type GiftDirection = "GIVEN" | "RECEIVED";
export type ReservationFilter = "ALL" | "ACTIVE" | "EXPIRED" | "CANCELLED";
export type ReservationStatus = "ACTIVE" | "PENDING" | "EXPIRED" | "CANCELLED";
export type Color = "SAGE" | "PEACH" | "LAVENDER" | "BLUE" | "PINK" | "MINT" | "YELLOW" | "CORAL";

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

/** What users may change about themselves. The address they sign in with is not part of it. */
export type UserProfileInput = {
  name: string;
  color: Color;
  bio: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: User;
};

export type FriendRequestsCapability = "CAN_INVITE";
export type FriendRequestReceivedCapability = "CAN_ACCEPT" | "CAN_DECLINE";
export type FriendRequestSentCapability = "CAN_CANCEL";

/** A sent invitation shows only the address it went to, whether or not that has an account. */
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

export type FriendCapability = "CAN_REMOVE";

/** A friend as the friend list gives it, with what the user may do about the friendship. */
export type ListedFriend = {
  id: string;
  name: string;
  color: Color;
  bio: string;
  capabilities: FriendCapability[];
};

export type FriendsResponse = {
  friends: ListedFriend[];
};

export type FriendRequestsResponse = {
  sent: FriendRequestSent[];
  received: FriendRequestReceived[];
  capabilities: FriendRequestsCapability[];
};

export type ReservationCapability = "CAN_CHANGE_DATE" | "CAN_CANCEL" | "CAN_CONFIRM";

export type Reservation = {
  id: string;
  itemId: string;
  name: string;
  description: string;
  date: string;
  status: ReservationStatus;
  capabilities: ReservationCapability[];
  recipient: {
    name: string;
    color: Color;
  };
};
export type ReservationsResponse = {
  reservations: Reservation[];
};

export type DashboardFriend = {
  id: string;
  name: string;
  color: Color;
  bio: string;
  wishCount: number;
};

export type DashboardResponse = {
  friends: DashboardFriend[];
  wishlistCount: number;
  reservationCount: number;
};

/** What the backend lets the signed-in user do with a resource. The UI offers nothing beyond it. */
export type WishlistCapability = "CAN_ADD_WISH" | "CAN_SUGGEST";
export type WishlistItemCapability = "CAN_EDIT" | "CAN_DELETE" | "CAN_RESERVE";

export type WishlistItem = {
  id: string;
  name: string;
  description: string;
  kind: WishlistItemKind;
  reserved: boolean;
  capabilities: WishlistItemCapability[];
};

/** An item of the signed-in user's own list, which never says whether it is reserved. */
export type MyWishlistItem = {
  id: string;
  name: string;
  description: string;
  kind: WishlistItemKind;
  capabilities: WishlistItemCapability[];
};

export type MyWishlistResponse = {
  items: MyWishlistItem[];
  capabilities: WishlistCapability[];
};

export type WishlistItemFields = {
  name: string;
  description: string;
};

/** A new item also says whose list it goes to and what it is; neither changes later. */
export type WishlistItemInput = {
  userId: string;
  name: string;
  description: string;
  kind: WishlistItemKind;
};

/** Whose list it is. The counts are all that friends learn about that person's gift history. */
export type WishlistOwner = {
  name: string;
  color: Color;
  bio: string;
  receivedCount: number;
  givenCount: number;
};

export type WishlistItemsResponse = {
  owner: WishlistOwner;
  items: WishlistItem[];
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
};
