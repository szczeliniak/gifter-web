# Gifter product assumptions

What the product is meant to do. Update this file when a decision changes. [openapi.yaml](openapi.yaml) says how
a backend delivers it.

## Purpose

Gifter helps to avoid unwanted and duplicate gifts while keeping the surprise. People list what they
would like to get. Friends reserve items so that nobody else buys the same thing, and add hidden
gift suggestions. Once a handover is confirmed, the gift appears in the history of both people.

## Accounts

- People register with their full name, email address and password, and can use the app only after
  verifying the address.
- A forgotten password is reset through a link sent by mail. A signed-in user can also change it,
  which ends the session.
- The profile holds a name, a color and a short description. The email address cannot be changed.
  The color is picked at random at registration.
- An account can be deleted after confirming with the password. Its gifts stay in other people's
  history under "Deleted account".
- A login lasts 30 days.

## Friends

- One person invites by email, the other accepts.
- An address without an account gets an invitation by mail. A sent invitation shows only the address.
- Only accepted friends see each other's wishlists and suggestions.
- Either side can end the friendship. Their reservations are cancelled and their suggestions for each
  other deleted.

## Wishlists

- People add, edit and delete the items on their own list. An item has a name and a description.
  Similar or repeated wishes are allowed.
- Owners never see whether their wish is reserved. They can edit or delete it even when it is, and
  nothing about that change reveals the reservation.
- A reservation of a deleted wish stays with the person who made it, who can cancel or confirm it but
  not change its date.

## Suggestions

- Friends can suggest gifts for a person. That person does not see them.
- All friends of that person see a suggestion. Only its author can edit or delete it, and only while
  it is not reserved.

## Reservations

- A friend can reserve a wish or a suggestion, and can hold several reservations at once. An item has
  one reservation at a time. For a shared gift, one of the people reserves it.
- Friends see that an item is reserved, not by whom.
- A reservation needs a handover date, from today up to six months ahead. The date can be changed
  within the same range, counted from the day of the change, until the reservation expires.
- The person who reserved can cancel.

## Handover

- The person who reserved confirms the handover, from the handover date on.
- The three days to confirm start the day after that date. Without a confirmation the reservation
  expires and the item can be reserved again.
- A confirmed gift leaves the wishlist and goes to the history of both people, dated the day of the
  confirmation.

## History

- Everyone has a private history of gifts received and given, and sees its details.
- Friends see only how many gifts a person has received and given, on that person's wishlist, next
  to their name and description.

## General

- The interface is in Polish and English.
- Days are counted in the `Europe/Warsaw` time zone.
