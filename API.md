# Gifter API contract

What the web app expects from its backend. Example responses are in `wiremock/mappings/`, and the
TypeScript models in `src/lib/gifter/types.ts`.

## Conventions

- Every path starts with `/api`, on the same origin as the app. Bodies are JSON.
- Signed-in requests carry the token from login as `Authorization: Bearer <token>`. A missing,
  invalid or expired token gets `401`, which ends the session in the app.
- A login token is valid for 30 days. There are no refresh tokens.
- Any `2xx` is a success. An error has the body `{ "error": "<name of the HTTP status>" }`, which is not
  a message for the user: the app chooses its own wording from the status and the operation. Besides
  the status it reads `code` of the error (only `WRONG_PASSWORD`, where an operation says so) and the
  `Retry-After` header of `429` and `503`.
- Every response carries an `X-Request-Id` header. A request may send its own (letters, digits, `-`, `_`,
  `.`, up to 64 characters). Quote it when reporting a problem.
- A body larger than 64 KiB gets `413`.
- Days are counted in the `Europe/Warsaw` time zone, both by the app and by the backend.
- Dates are `YYYY-MM-DD` strings. Ids are strings (the mocks use UUIDs).
- Every field listed below is required, unless marked as optional. A text with no value is an empty string, not `null`.
- The app validates input, but the backend has to validate it again and check every permission.
- After a successful write the app loads the affected data again, so writes need no response body.

## Paging

Lists that can grow take `limit` (1 to 100, 50 when left out) and `offset` (0 to 100000, 0 when left
out); anything else is `400`. A page beyond the end is empty, not an error. They answer with their
entries and `page`, where `total` is the length of the whole list:

```json
{ "page": { "total": 120, "limit": 50, "offset": 0 } }
```

| List                                   | Entries        | Order                                   |
| -------------------------------------- | -------------- | --------------------------------------- |
| `GET /friends`                         | `friends`      | by name in the order of Polish, then id |
| `GET /friends/requests`, only received | `received`     | newest first                            |
| `GET /wishlist-items/mine`             | `items`        | oldest first                            |
| `GET /wishlist-items?userId=…`         | `items`        | oldest first                            |
| `GET /reservations`                    | `reservations` | by handover date, then creation time    |
| `GET /gifts`                           | `gifts`        | newest first                            |

`sent` of `GET /friends/requests` (at most 100) and the friends of `GET /dashboard` are not paged. The
app asks for 50 entries at a time and shows a "Load more" button while `total` is larger than what it
holds. After a write it asks again for every page on screen.

## Errors

| Status | Meaning                                         | What the app does                                                                 |
| ------ | ----------------------------------------------- | --------------------------------------------------------------------------------- |
| `400`  | The request breaks the contract or a rule       | A form that checks the rules meets it only as `WRONG_PASSWORD`                    |
| `401`  | No valid token, or wrong credentials at sign-in | Ends the session; at sign-in, reports a failed sign-in                            |
| `403`  | Not allowed                                     | Reports the failure; an action offered by `capabilities` is a bug                 |
| `404`  | Not found, or not visible to the user           | Reports the failure; a resent request that is gone loads the lists again          |
| `409`  | Conflicts with the current state                | Reports the failure; a taken address and a too early resend get their own message |
| `410`  | A link has expired                              | Offers to ask for a new link                                                      |
| `413`  | The body is larger than 64 KiB                  | A bug of the client                                                               |
| `429`  | Too many attempts                               | Shows `Retry-After` in a toast and does not retry sooner                          |
| `500`  | The server failed                               | Reports the failure                                                               |
| `503`  | The database did not answer in time             | Shows `Retry-After` in a toast; the user tries again                              |

A `404` does not tell "does not exist" from "is not yours", so that nobody can ask whether an id exists.

## Shared shapes

| Shape         | Fields                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------- |
| `User`        | `id`, `name`, `color`                                                                    |
| `Friend`      | `id`, `name`, `color`, `bio`                                                             |
| `UserProfile` | `id`, `name`, `color`, `bio`                                                             |
| `color`       | `"SAGE"`, `"PEACH"`, `"LAVENDER"`, `"BLUE"`, `"PINK"`, `"MINT"`, `"YELLOW"` or `"CORAL"` |

## Accounts (no token)

| Endpoint                         | Request body                | Success                       | Errors                                             |
| -------------------------------- | --------------------------- | ----------------------------- | -------------------------------------------------- |
| `POST /auth/login`               | `email`, `password`         | `200` `{ token, user: User }` | `401` wrong credentials, `403` not verified, `429` |
| `POST /auth/logout`              |                             | `204`                         | `401`                                              |
| `POST /auth/register`            | `name`, `email`, `password` | `201`                         | `409` email of a verified account, `429`           |
| `POST /auth/verify-email`        | `token`                     | `204`                         | `400`, `404` or `410` unknown or expired token     |
| `POST /auth/resend-verification` | `email`                     | `204`, also for unknown email |                                                    |
| `POST /auth/forgot-password`     | `email`                     | `204`, also for unknown email |                                                    |
| `POST /auth/reset-password`      | `token`, `password`         | `204`                         | `400`, `404` or `410` unknown or expired token     |

`name` has at most 100 characters, `email` at most 254, and `password` from 8 to 256. The verification
mail links to `/verify-email?token=…` on the app's origin.

`POST /auth/logout` is the only call in this table that carries the token. It ends the login of that
token and leaves the other logins of the user. The app sends it on sign-out and signs out locally
whatever the answer is.

Email addresses may have non-ASCII letters in the domain (`jan@łódź.pl`). The app sends them as typed,
without surrounding spaces.

The mail with a password reset links to `/reset-password?token=…`. A changed password invalidates the
login tokens issued before.

## Profile

| Endpoint                   | Request body                     | Success             | Errors                                         |
| -------------------------- | -------------------------------- | ------------------- | ---------------------------------------------- |
| `GET /users/{id}`          |                                  | `200` `UserProfile` | `403` not the own user                         |
| `PUT /users/{id}`          | `name`, `color`, `bio`           | `204`               | `403` not the own user                         |
| `PUT /users/{id}/password` | `currentPassword`, `newPassword` | `204`               | `400` `WRONG_PASSWORD`, `403` not the own user |
| `DELETE /users/{id}`       | `password`                       | `204`               | `400` `WRONG_PASSWORD`, `403` not the own user |

- A user reads and changes only their own profile. The email address cannot be changed.
- `name` is required. `bio` is empty at first and at most 200 characters long.
- The backend picks a random `color` at registration, so it always has a value.
- `newPassword` has from 8 to 256 characters. A changed password invalidates the login tokens issued
  before, including the one that made the request.
- A wrong password gets `400`, not `401`, which would end the session, and the body has `code`
  `WRONG_PASSWORD`. The app shows a wrong password beside the field only for that code; a `400`
  without it is a rule that its form missed and is reported as a failure.
- Deleting an account deletes the user's friendships, invitations, wishlist and suggestions, and
  cancels their reservations and the reservations on their list. Gifts stay in the history of other
  people, with an empty `otherPersonName`. The cancelled reservations on the deleted list disappear
  from `GET /reservations` altogether.

## Dashboard

`GET /dashboard` returns:

```json
{
  "friends": [
    { "id": "…", "name": "…", "email": "…", "color": "SAGE", "bio": "…", "wishCount": 3 }
  ],
  "wishlistCount": 4,
  "reservationCount": 2
}
```

`friends` are all friends of the signed-in user. `wishCount` counts a friend's own wishes, without
suggestions. `wishlistCount` counts the signed-in user's wishes and `reservationCount` their
`ACTIVE` and `PENDING` reservations.
Neither count may reveal secret suggestions to the person they are for.

## Friends

| Endpoint                             | Request body | Success                                   |
| ------------------------------------ | ------------ | ----------------------------------------- |
| `GET /friends`                       |              | `200` `{ friends: ListedFriend[], page }` |
| `DELETE /friends/{userId}`           |              | `204`, ends the friendship                |
| `GET /friends/requests`              |              | `200`, shape below                        |
| `POST /friends/requests`             | `email`      | `201`                                     |
| `PUT /friends/requests/{id}`         |              | `204`, accepts a received request         |
| `DELETE /friends/requests/{id}`      |              | `204`, declines or cancels the request    |
| `POST /friends/requests/{id}/resend` |              | `204`, mails the invitation again         |

```json
{
  "sent": [{ "id": "…", "email": "…", "capabilities": ["CAN_CANCEL"] }],
  "received": [{ "id": "…", "user": "Friend", "capabilities": ["CAN_ACCEPT", "CAN_DECLINE"] }],
  "page": { "total": 1, "limit": 50, "offset": 0 },
  "capabilities": ["CAN_INVITE"]
}
```

- `POST /friends/requests` succeeds also for an address without an account. The backend then mails an
  invitation to it.
- A sent request holds only the invited `email`. It does not say whether the address has an account.
- Once the invited person has an account with that address, the request shows up in their received
  requests.
- `ListedFriend` is a `Friend` with `email` and `capabilities`: `["CAN_REMOVE"]` when the friendship may be ended.
- Ending a friendship works for both sides. The reservations between the two are cancelled and their
  suggestions on each other's lists deleted. The gift history stays.
- At most one request may be pending between two people, in either direction.
- Inviting oneself, a friend, or an address that already has a pending request gets `409`, and so does
  inviting when 100 invitations wait for an answer. Accepting gets `409` when one of the two has 500
  friends already; the request stays.
- Ending a friendship with somebody who is not a friend gets `404`. A request that is not the user's to
  answer gets `404` as well.
- `POST /friends/requests/{id}/resend` is for the sender of the request, at most once an hour, and
  mails only an address without an account or with one that is not verified yet. It gets `404` for a
  request the user did not send and `409` when the last mail went out less than an hour ago. It counts
  against the same limits as an invitation. The request has no capability for it: the app offers it for
  every sent request.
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
    "email": "…",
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
  "page": { "total": 1, "limit": 50, "offset": 0 },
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
  "page": { "total": 1, "limit": 50, "offset": 0 },
  "capabilities": ["CAN_ADD_WISH"]
}
```

- Only friends of the owner see a list.
- A list holds at most 200 wishes and 100 suggestions; adding more gets `409`. A wish for somebody else
  or a suggestion for oneself gets `403`, and a list of somebody who is not a friend `404`.
- Editing or deleting an item that does not exist or is not the user's gets `404`.
- `receivedCount` and `givenCount` count the confirmed gifts the owner has received and given,
  including those exchanged with people who deleted their account. Friends learn nothing else about
  the history.
- `?userId=` answers `404` for an unknown user and for one who is not a friend; the two are not told
  apart. It answers `403` for the user's own id, or it would bypass what `/mine` hides.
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
  ],
  "page": { "total": 1, "limit": 50, "offset": 0 }
}
```

- `GET /reservations` returns only the signed-in user's reservations, and only that user may change
  them.
- An item has at most one `ACTIVE` or `PENDING` reservation. Reserving it again gets `409`, and so does
  reserving when the user has 100 live reservations already.
- A reservation or an item that does not exist, is not on the list of a friend, or is not the user's
  gets `404`.
- `PUT …/reservations/{reservationId}` changes the date of the reservation.
- `date` is the planned handover: from today up to six calendar months ahead.
- With the handover date D, a reservation is `ACTIVE` up to D, `PENDING` from D+1 to D+3 and
  `EXPIRED` from D+4. An expired item can be reserved again. `CANCELLED` follows from the user's
  action.
- `status` in the query is `ALL`, `ACTIVE` (includes `PENDING`), `EXPIRED` or `CANCELLED`.
- Cancelling frees the item. Cancelling a reservation that is cancelled or expired gets `409`.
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
  ],
  "page": { "total": 1, "limit": 50, "offset": 0 }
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

A sent request can be mailed again (`POST /friends/requests/{id}/resend`) without a capability of its own.
