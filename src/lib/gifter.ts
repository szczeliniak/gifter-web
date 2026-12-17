import { addMonths, differenceInCalendarDays, format, parseISO } from "date-fns";
export type User = {
  id: string;
  name: string;
  email: string;
  initials: string;
  color: string;
  birthday: string;
  bio: string;
};
export type Item = {
  id: string;
  owner: string;
  name: string;
  description: string;
  kind: "wish" | "suggestion";
  author: string;
};
export type Friendship = { id: string; from: string; to: string; status: "pending" | "accepted" };
export type Reservation = {
  id: string;
  itemId: string;
  recipient: string;
  by: string;
  name: string;
  description: string;
  date: string;
  status: "active" | "cancelled" | "confirmed";
};
export type History = {
  id: string;
  by: string;
  recipient: string;
  name: string;
  description: string;
  date: string;
};
export type Store = {
  users: User[];
  items: Item[];
  friendships: Friendship[];
  reservations: Reservation[];
  history: History[];
  today: string;
};
export const users: User[] = [
  {
    id: "alex",
    name: "Alex Morgan",
    email: "alex@example.com",
    initials: "AM",
    color: "peach",
    birthday: "November 24",
    bio: "A little coffee, a good book, and a weekend outdoors.",
  },
  {
    id: "emma",
    name: "Emma Wilson",
    email: "emma@example.com",
    initials: "EW",
    color: "sage",
    birthday: "December 22",
    bio: "Plant parent, slow mornings, and all things handmade.",
  },
  {
    id: "james",
    name: "James Chen",
    email: "james@example.com",
    initials: "JC",
    color: "lavender",
    birthday: "January 8",
    bio: "Always looking for the next trail and the perfect brew.",
  },
  {
    id: "sophie",
    name: "Sophie Miller",
    email: "sophie@example.com",
    initials: "SM",
    color: "peach",
    birthday: "February 14",
    bio: "Making space for creativity, one little project at a time.",
  },
  {
    id: "oliver",
    name: "Oliver Taylor",
    email: "oliver@example.com",
    initials: "OT",
    color: "blue",
    birthday: "March 3",
    bio: "Music collector and enthusiastic home cook.",
  },
  {
    id: "mia",
    name: "Mia Davis",
    email: "mia@example.com",
    initials: "MD",
    color: "lavender",
    birthday: "April 18",
    bio: "Books, baking, and beautiful little things.",
  },
];
export function seed(): Store {
  return {
    users: users.map((u) => ({ ...u })),
    today: "2026-12-17",
    friendships: [
      { id: "f1", from: "alex", to: "emma", status: "accepted" },
      { id: "f2", from: "alex", to: "james", status: "accepted" },
      { id: "f3", from: "alex", to: "sophie", status: "accepted" },
      { id: "f4", from: "alex", to: "oliver", status: "accepted" },
      { id: "f5", from: "mia", to: "alex", status: "pending" },
      { id: "f6", from: "emma", to: "james", status: "accepted" },
    ],
    items: [
      {
        id: "e1",
        owner: "emma",
        name: "A handmade ceramic mug",
        description:
          "Something a little wonky and full of character. Earthy colors are my favorite.",
        kind: "wish",
        author: "emma",
      },
      {
        id: "e2",
        owner: "emma",
        name: "The Creative Act",
        description: "The book by Rick Rubin. I’d love a hardcover copy for my bedside table.",
        kind: "wish",
        author: "emma",
      },
      {
        id: "e3",
        owner: "emma",
        name: "A cozy linen throw",
        description: "For slow Sunday mornings on the sofa. Natural or olive would be lovely.",
        kind: "wish",
        author: "emma",
      },
      {
        id: "e4",
        owner: "emma",
        name: "Pottery workshop",
        description: "She keeps talking about trying the pottery studio on Maple Street.",
        kind: "suggestion",
        author: "alex",
      },
      {
        id: "j1",
        owner: "james",
        name: "Pour-over coffee set",
        description: "A V60 dripper and a little glass server for my morning ritual.",
        kind: "wish",
        author: "james",
      },
      {
        id: "j2",
        owner: "james",
        name: "A great hiking daypack",
        description: "Lightweight, around 20 liters, with room for a water bottle.",
        kind: "wish",
        author: "james",
      },
      {
        id: "s1",
        owner: "sophie",
        name: "Watercolor sketchbook",
        description: "Cold-pressed paper that can come on little adventures.",
        kind: "wish",
        author: "sophie",
      },
      {
        id: "s2",
        owner: "sophie",
        name: "A set of beautiful pencils",
        description: "Soft graphite pencils for my sketching practice.",
        kind: "wish",
        author: "sophie",
      },
      {
        id: "o1",
        owner: "oliver",
        name: "A record store gift card",
        description: "There’s always another album on my list.",
        kind: "wish",
        author: "oliver",
      },
      {
        id: "a1",
        owner: "alex",
        name: "An everyday tote bag",
        description: "A sturdy canvas tote for books and groceries.",
        kind: "wish",
        author: "alex",
      },
      {
        id: "a2",
        owner: "alex",
        name: "A beautiful cookbook",
        description: "Seasonal recipes with plenty of vegetables.",
        kind: "wish",
        author: "alex",
      },
      {
        id: "a3",
        owner: "alex",
        name: "A little desk plant",
        description: "Something easy to care for that likes indirect light.",
        kind: "wish",
        author: "alex",
      },
    ],
    reservations: [
      {
        id: "r1",
        itemId: "e1",
        recipient: "emma",
        by: "alex",
        name: "A handmade ceramic mug",
        description:
          "Something a little wonky and full of character. Earthy colors are my favorite.",
        date: "2026-12-22",
        status: "active",
      },
      {
        id: "r2",
        itemId: "j1",
        recipient: "james",
        by: "alex",
        name: "Pour-over coffee set",
        description: "A V60 dripper and a little glass server for my morning ritual.",
        date: "2026-12-15",
        status: "active",
      },
      {
        id: "r3",
        itemId: "e2",
        recipient: "emma",
        by: "james",
        name: "The Creative Act",
        description: "The book by Rick Rubin.",
        date: "2026-12-24",
        status: "active",
      },
      {
        id: "r4",
        itemId: "a1",
        recipient: "alex",
        by: "emma",
        name: "An everyday tote bag",
        description: "A sturdy canvas tote for books and groceries.",
        date: "2026-12-24",
        status: "active",
      },
      {
        id: "r5",
        itemId: "s1",
        recipient: "sophie",
        by: "alex",
        name: "Watercolor sketchbook",
        description: "Cold-pressed paper.",
        date: "2026-12-10",
        status: "cancelled",
      },
    ],
    history: [
      {
        id: "h1",
        by: "alex",
        recipient: "sophie",
        name: "A set of watercolor paints",
        description: "A pocket-sized set for creative adventures.",
        date: "2026-11-12",
      },
      {
        id: "h2",
        by: "emma",
        recipient: "alex",
        name: "The little book of slow living",
        description: "A thoughtful read for quieter weekends.",
        date: "2026-11-24",
      },
    ],
  };
}
export function friends(s: Store, id: string) {
  return s.users.filter((u) =>
    s.friendships.some(
      (f) =>
        f.status === "accepted" &&
        ((f.from === id && f.to === u.id) || (f.to === id && f.from === u.id)),
    ),
  );
}
export function isFriend(s: Store, a: string, b: string) {
  return friends(s, a).some((u) => u.id === b);
}
export function status(r: Reservation, today: string) {
  if (r.status !== "active") return r.status;
  const days = differenceInCalendarDays(parseISO(today), parseISO(r.date));
  return days > 3 ? "expired" : days >= 1 ? "pending" : "active";
}
export function reservationFor(s: Store, id: string) {
  return s.reservations.find(
    (r) => r.itemId === id && ["active", "pending"].includes(status(r, s.today)),
  );
}
export function visibleItems(s: Store, viewer: string, owner: string) {
  if (viewer !== owner && !isFriend(s, viewer, owner)) return [];
  return s.items
    .filter((i) => i.owner === owner && (viewer !== owner || i.kind === "wish"))
    .map((i) => ({ ...i, ...(viewer !== owner ? { reserved: !!reservationFor(s, i.id) } : {}) }));
}
export function maxDate(today: string) {
  return format(addMonths(parseISO(today), 6), "yyyy-MM-dd");
}
export function validateDate(date: string, today: string) {
  return !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parseISO(date).getTime()) ||
    date < today ||
    date > maxDate(today)
    ? "Choose a date from today through six calendar months from today."
    : "";
}
export type Action =
  | { type: "saveItem"; item: Item }
  | { type: "deleteItem"; id: string }
  | { type: "request"; to: string }
  | { type: "respond"; id: string; accept: boolean }
  | { type: "reserve"; itemId: string; date: string }
  | { type: "date"; id: string; date: string }
  | { type: "cancel"; id: string }
  | { type: "confirm"; id: string }
  | { type: "today"; date: string };
export function mutate(s: Store, who: string, a: Action): Store {
  const n = structuredClone(s);
  const id = () => crypto.randomUUID();
  if (a.type === "today") {
    n.today = a.date;
    return n;
  }
  if (a.type === "saveItem") {
    const i = a.item;
    const old = n.items.find((x) => x.id === i.id);
    if (i.kind === "wish" && i.owner !== who)
      throw Error("Only the owner can change this wishlist.");
    if (
      i.kind === "suggestion" &&
      (!isFriend(n, who, i.owner) ||
        i.owner === who ||
        i.author !== who ||
        (old && reservationFor(n, i.id)))
    )
      throw Error("Only the author can change an unreserved suggestion.");
    if (!i.name.trim()) throw Error("Please add a gift name.");
    n.items = old
      ? n.items.map((x) => (x.id === i.id ? { ...i } : x))
      : [...n.items, { ...i, id: id() }];
  }
  if (a.type === "deleteItem") {
    const i = n.items.find((x) => x.id === a.id);
    if (!i) throw Error("Gift not found.");
    if (i.kind === "wish" ? i.owner !== who : i.author !== who || !!reservationFor(n, i.id))
      throw Error("You cannot delete this gift.");
    n.items = n.items.filter((x) => x.id !== a.id);
  }
  if (a.type === "request") {
    if (
      a.to === who ||
      n.friendships.some(
        (f) => (f.from === who && f.to === a.to) || (f.to === who && f.from === a.to),
      )
    )
      throw Error("You already have a connection or pending request.");
    n.friendships.push({ id: id(), from: who, to: a.to, status: "pending" });
  }
  if (a.type === "respond") {
    const f = n.friendships.find((x) => x.id === a.id && x.to === who && x.status === "pending");
    if (!f) throw Error("Request not found.");
    if (a.accept) f.status = "accepted";
    else n.friendships = n.friendships.filter((x) => x.id !== a.id);
  }
  if (a.type === "reserve") {
    const i = n.items.find((x) => x.id === a.itemId);
    if (!i || !isFriend(n, who, i.owner) || reservationFor(n, i.id))
      throw Error("This gift is not available to reserve.");
    const error = validateDate(a.date, n.today);
    if (error) throw Error(error);
    n.reservations.push({
      id: id(),
      itemId: i.id,
      recipient: i.owner,
      by: who,
      name: i.name,
      description: i.description,
      date: a.date,
      status: "active",
    });
  }
  if (a.type === "date" || a.type === "cancel" || a.type === "confirm") {
    const r = n.reservations.find((x) => x.id === a.id && x.by === who);
    if (!r || !["active", "pending"].includes(status(r, n.today)))
      throw Error("This reservation is no longer active.");
    if (a.type === "date") {
      const error = validateDate(a.date, n.today);
      if (error) throw Error(error);
      r.date = a.date;
    }
    if (a.type === "cancel") r.status = "cancelled";
    if (a.type === "confirm") {
      if (status(r, n.today) !== "pending")
        throw Error("Confirmation opens the day after your planned handover.");
      r.status = "confirmed";
      n.history.push({
        id: id(),
        by: who,
        recipient: r.recipient,
        name: r.name,
        description: r.description,
        date: r.date,
      });
    }
  }
  return n;
}
// Swap these methods for a Vert.x HTTP REST client. No server or persistence is used.
export const mockApi = {
  async execute(s: Store, who: string, a: Action) {
    await new Promise((resolve) => setTimeout(resolve, 180));
    return mutate(s, who, a);
  },
};
export function prettyDate(date: string) {
  return format(parseISO(date), "MMM d, yyyy");
}
