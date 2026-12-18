# Gifter API contract

What the web app expects from its backend. Example responses are in `wiremock/mappings/`, and the
TypeScript models in `src/lib/gifter/types.ts`.

## Conventions

- Every path starts with `/api`, on the same origin as the app. Bodies are JSON.
- Signed-in requests carry the token from login as `Authorization: Bearer <token>`. A missing,
  invalid or expired token gets `401`, which ends the session in the app.
- A login token is valid for 30 days. There are no refresh tokens.
- Any `2xx` is a success. The app reads only the status of an error, never its body.
- Days are counted in the `Europe/Warsaw` time zone, both by the app and by the backend.
- Dates are `YYYY-MM-DD` strings. Ids are strings (the mocks use UUIDs).
- Every field listed below is required, unless marked as optional. A text with no value is an empty string, not `null`.
- The app validates input, but the backend has to validate it again and check every permission.
- After a successful write the app loads the affected data again, so writes need no response body.

## Shared shapes

| Shape         | Fields                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------- |
| `User`        | `id`, `name`, `color`                                                                    |
| `Friend`      | `id`, `name`, `color`, `bio`                                                             |
| `UserProfile` | `id`, `name`, `color`, `bio`                                                             |
| `color`       | `"SAGE"`, `"PEACH"`, `"LAVENDER"`, `"BLUE"`, `"PINK"`, `"MINT"`, `"YELLOW"` or `"CORAL"` |

## Accounts (no token)

| Endpoint                         | Request body                | Success                       | Errors                                         |
| -------------------------------- | --------------------------- | ----------------------------- | ---------------------------------------------- |
| `POST /auth/login`               | `email`, `password`         | `200` `{ token, user: User }` | `401` wrong credentials, `403` not verified    |
| `POST /auth/register`            | `name`, `email`, `password` | `201`                         | `409` email already taken                      |
| `POST /auth/verify-email`        | `token`                     | `204`                         | `400`, `404` or `410` unknown or expired token |
| `POST /auth/resend-verification` | `email`                     | `204`, also for unknown email |                                                |
| `POST /auth/forgot-password`     | `email`                     | `204`, also for unknown email |                                                |
| `POST /auth/reset-password`      | `token`, `password`         | `204`                         | `400`, `404` or `410` unknown or expired token |

`name` has at most 100 characters and `password` at least 8. The verification mail links to
`/verify-email?token=…` on the app's origin.

Email addresses may have non-ASCII letters in the domain (`jan@łódź.pl`). The app sends them as typed,
without surrounding spaces.

The mail with a password reset links to `/reset-password?token=…`. A changed password invalidates the
login tokens issued before.

## Profile

| Endpoint                   | Request body                     | Success             | Errors                                               |
| -------------------------- | -------------------------------- | ------------------- | ---------------------------------------------------- |
| `GET /users/{id}`          |                                  | `200` `UserProfile` | `403` not the own user                               |
| `PUT /users/{id}`          | `name`, `color`, `bio`           | `204`               | `403` not the own user                               |
| `PUT /users/{id}/password` | `currentPassword`, `newPassword` | `204`               | `400` wrong current password, `403` not the own user |
| `DELETE /users/{id}`       | `password`                       | `204`               | `400` wrong password, `403` not the own user         |

- A user reads and changes only their own profile. The email address cannot be changed.
- `name` is required. `bio` is empty at first and at most 200 characters long.
- The backend picks a random `color` at registration, so it always has a value.
- `newPassword` has at least 8 characters. A changed password invalidates the login tokens issued
  before, including the one that made the request.
- A wrong password gets `400`, not `401`, which would end the session.
- Deleting an account deletes the user's friendships, invitations, wishlist and suggestions, and
  cancels their reservations and the reservations on their list. Gifts stay in the history of other
  people, with an empty `otherPersonName`. The cancelled reservations on the deleted list disappear
  from `GET /reservations` altogether.

## Dashboard

`GET /dashboard` returns:

```json
{
  "friends": [{ "id": "…", "name": "…", "color": "SAGE", "bio": "…", "wishCount": 3 }],
  "wishlistCount": 4,
  "reservationCount": 2
}
```

`friends` are all friends of the signed-in user. `wishCount` counts a friend's own wishes, without
suggestions. `wishlistCount` counts the signed-in user's wishes and `reservationCount` their
`ACTIVE` and `PENDING` reservations.
Neither count may reveal secret suggestions to the person they are for.

## Friends

| Endpoint                        | Request body | Success                                |
| ------------------------------- | ------------ | -------------------------------------- |
| `GET /friends`                  |              | `200` `{ friends: ListedFriend[] }`    |
| `DELETE /friends/{userId}`      |              | `204`, ends the friendship             |
| `GET /friends/requests`         |              | `200`, shape below                     |
| `POST /friends/requests`        | `email`      | `201`                                  |
| `PUT /friends/requests/{id}`    |              | `204`, accepts a received request      |
| `DELETE /friends/requests/{id}` |              | `204`, declines or cancels the request |

```json
{
  "sent": [{ "id": "…", "email": "…", "capabilities": ["CAN_CANCEL"] }],
  "received": [{ "id": "…", "user": "Friend", "capabilities": ["CAN_ACCEPT", "CAN_DECLINE"] }],
  "capabilities": ["CAN_INVITE"]
}
```

- `POST /friends/requests` succeeds also for an address without an account. The backend then mails an
  invitation to it.
- A sent request holds only the invited `email`. It does not say whether the address has an account.
- Once the invited person has an account with that address, the request shows up in their received
  requests.
- `ListedFriend` is a `Friend` with `capabilities`: `["CAN_REMOVE"]` when the friendship may be ended.
- Ending a friendship works for both sides. The reservations between the two are cancelled and their
  suggestions on each other's lists deleted. The gift history stays.
- At most one request may be pending between two people, in either direction.
- Inviting oneself, a friend, or an address that already has a pending request gets `409`.
- The invitation mail links to `/register` on the app's origin.

## Wishlists

| Endpoint                       | Request body                            | Success            |
| ------------------------------ | --------------------------------------- | ------------------ |
| `GET /wishlist-items/mine`     |                                         | `200`, own list    |
| `GET /wishlist-items?userId=…` |                                         | `200`, shape below |
| `POST /wishlist-items`         | `userId`, `name`, `description`, `kind` | `201`              |
| `PUT /wishlist-items/{id}`     | `name`, `description`                   | `204`              |
| `DELETE /wishlist-items/{id}`  |                                         | `204`              |

Another user's list (`?userId=…`):

```json
{
  "owner": {
    "name": "…",
    "color": "SAGE",
    "bio": "…",
    "receivedCount": 4,
    "givenCount": 6
  },
  "items": [
    {
      "id": "…",
      "name": "…",
      "description": "",
      "kind": "WISH",
      "reserved": false,
      "capabilities": ["CAN_RESERVE"]
    }
  ],
  "capabilities": ["CAN_SUGGEST"]
}
```

The signed-in user's own list (`/mine`) has no `owner`, and its items have no `reserved`:

```json
{
  "items": [
    {
      "id": "…",
      "name": "…",
      "description": "",
      "kind": "WISH",
      "capabilities": ["CAN_EDIT", "CAN_DELETE"]
    }
  ],
  "capabilities": ["CAN_ADD_WISH"]
}
```

- Only friends of the owner see a list.
- `receivedCount` and `givenCount` count the confirmed gifts the owner has received and given,
  including those exchanged with people who deleted their account. Friends learn nothing else about
  the history.
- `?userId=` answers `403` for a list the user may not see and `404` for an unknown user. It answers
  `403` for the user's own id too, or it would bypass what `/mine` hides.
- `kind` is `"WISH"` (added by the owner) or `"SUGGESTION"` (added by a friend). `name` has at most
  100 characters and `description` at most 500.
- A suggestion is visible to all friends of the list owner. Only its author may edit or delete it,
  and only while it is not reserved. A reserved suggestion carries neither `CAN_EDIT` nor
  `CAN_DELETE`, and changing it anyway gets `409`.
- **The owner must never learn what is planned for them.** Leave suggestions out of `/mine`, and give
  reserved and free items there the same `capabilities`.
- Deleting an item keeps an existing reservation visible to the person who made it, who can still
  cancel or confirm it. Its date can no longer be changed.

## Reservations

| Endpoint                                                            | Request body | Success            |
| ------------------------------------------------------------------- | ------------ | ------------------ |
| `GET /reservations?status=…`                                        |              | `200`, shape below |
| `POST /wishlist-items/{itemId}/reservations`                        | `date`       | `204`              |
| `PUT /wishlist-items/{itemId}/reservations/{reservationId}`         | `date`       | `204`              |
| `DELETE /wishlist-items/{itemId}/reservations/{reservationId}`      |              | `204`              |
| `PUT /wishlist-items/{itemId}/reservations/{reservationId}/confirm` |              | `204`              |

```json
{
  "reservations": [
    {
      "id": "…",
      "wishlistItemId": "…",
      "name": "…",
      "description": "",
      "date": "2026-12-24",
      "status": "ACTIVE",
      "capabilities": ["CAN_CHANGE_DATE", "CAN_CANCEL"],
      "recipient": { "name": "…", "color": "SAGE" }
    }
  ]
}
```

- `GET /reservations` returns only the signed-in user's reservations, and only that user may change
  them.
- An item has at most one `ACTIVE` or `PENDING` reservation. Reserving it again gets `409`.
- `PUT …/reservations/{reservationId}` changes the date of the reservation.
- `date` is the planned handover: from today up to six calendar months ahead.
- With the handover date D, a reservation is `ACTIVE` up to D, `PENDING` from D+1 to D+3 and
  `EXPIRED` from D+4. An expired item can be reserved again. `CANCELLED` follows from the user's
  action.
- `status` in the query is `ALL`, `ACTIVE` (includes `PENDING`), `EXPIRED` or `CANCELLED`.
- Cancelling frees the item.
- A handover can be confirmed from its date D on, so while the reservation is `ACTIVE` on D itself
  or `PENDING`. Confirming earlier would spoil the surprise and gets `409`. The reservation then disappears from the list, under every filter, and becomes a gift in the
  history of both people, dated the day of the confirmation. The item leaves the owner's wishlist, so
  it cannot be reserved again.

## Gift history

`GET /gifts` returns only the signed-in user's own history:

```json
{
  "gifts": [
    {
      "id": "…",
      "direction": "GIVEN",
      "otherPersonName": "…",
      "name": "…",
      "description": "",
      "date": "2026-12-01"
    }
  ]
}
```

`direction` is `"GIVEN"` or `"RECEIVED"`. `otherPersonName` is empty when that account was deleted.

## Capabilities

The app shows an action only when the matching value is present.

| Where                    | Value             | Given in the mocks when                |
| ------------------------ | ----------------- | -------------------------------------- |
| Listed friend            | `CAN_REMOVE`      | always                                 |
| Friend requests response | `CAN_INVITE`      | always                                 |
| Received request         | `CAN_ACCEPT`      | always                                 |
| Received request         | `CAN_DECLINE`     | always                                 |
| Sent request             | `CAN_CANCEL`      | always                                 |
| Wishlist response        | `CAN_ADD_WISH`    | own list                               |
| Wishlist response        | `CAN_SUGGEST`     | a friend's list                        |
| Item                     | `CAN_EDIT`        | own wish, or own unreserved suggestion |
| Item                     | `CAN_DELETE`      | own wish, or own unreserved suggestion |
| Item                     | `CAN_RESERVE`     | a friend's item that is not reserved   |
| Reservation              | `CAN_CHANGE_DATE` | `ACTIVE` or `PENDING`                  |
| Reservation              | `CAN_CANCEL`      | `ACTIVE` or `PENDING`                  |
| Reservation              | `CAN_CONFIRM`     | `PENDING`, or `ACTIVE` on its date     |
