<script setup lang="ts">
import { computed, reactive, ref, toRaw } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  friends,
  isFriend,
  maxDate,
  mutate,
  seed,
  status,
  validateDate,
  visibleItems,
  type Action,
  type Item,
} from "./lib/gifter";

const route = useRoute();
const router = useRouter();
const data = reactive(seed());
const who = ref("alex");
const busy = ref(false);
const notice = ref("");
const modal = ref<"wish" | "reserve" | "friend" | null>(null);
const editing = ref<Item | null>(null);
const formName = ref("");
const formDescription = ref("");
const formDate = ref(data.today);
const search = ref("");
const formError = ref("");
const path = computed(() => route.path);
const currentUser = computed(() => data.users.find((user) => user.id === who.value)!);
const profileId = computed(() => String(route.params.id ?? who.value));
const profile = computed(() => data.users.find((user) => user.id === profileId.value));
const ownProfile = computed(() => profileId.value === who.value);
const pageTitle = computed(
  () =>
    ({
      "/": `Good things start with you, ${currentUser.value.name.split(" ")[0]}.`,
      "/wishlist": "My wishlist",
      "/friends": "Good friends. Great gifts.",
      "/reservations": "Little surprises, thoughtfully planned.",
      "/history": "The moments worth remembering.",
    })[path.value] ?? "A little inspiration",
);
const pageDescription = computed(
  () =>
    ({
      "/": "A little thought today. A really happy someone tomorrow.",
      "/wishlist": "A few ideas for the people who love you.",
      "/friends": "A little closer to the people you love celebrating.",
      "/reservations": "Your gift plans are private from their recipients.",
      "/history": "A private little record of the joy you’ve given and received.",
    })[path.value] ?? "Discover something that would make them smile.",
);
const people = computed(() => friends(data, who.value));
const reservations = computed(() =>
  data.reservations.filter(
    (item) => item.by === who.value && ["active", "pending"].includes(status(item, data.today)),
  ),
);
const wishes = computed(() => visibleItems(data, who.value, profileId.value));
const incoming = computed(() =>
  data.friendships.filter((item) => item.to === who.value && item.status === "pending"),
);
const outgoing = computed(() =>
  data.friendships.filter((item) => item.from === who.value && item.status === "pending"),
);
const matches = computed(() =>
  data.users.filter(
    (user) =>
      user.id !== who.value &&
      `${user.name} ${user.email}`.toLowerCase().includes(search.value.toLowerCase()),
  ),
);
const historyGiven = computed(() => data.history.filter((item) => item.by === who.value));
const historyReceived = computed(() => data.history.filter((item) => item.recipient === who.value));

async function run(action: Action, message = "Saved successfully") {
  busy.value = true;
  formError.value = "";
  try {
    await new Promise((resolve) => setTimeout(resolve, 120));
    Object.assign(data, mutate(toRaw(data), who.value, action));
    notice.value = message;
    window.setTimeout(() => {
      notice.value = "";
    }, 2600);
    return true;
  } catch (error) {
    formError.value =
      error instanceof Error ? error.message : "Something went wrong. Please try again.";
    return false;
  } finally {
    busy.value = false;
  }
}
function openWish(item?: Item) {
  editing.value = item ?? {
    id: "",
    owner: who.value,
    name: "",
    description: "",
    kind: "wish",
    author: who.value,
  };
  formName.value = item?.name ?? "";
  formDescription.value = item?.description ?? "";
  formError.value = "";
  modal.value = "wish";
}
async function saveWish() {
  if (!editing.value) return;
  if (
    await run(
      {
        type: "saveItem",
        item: {
          ...editing.value,
          name: formName.value.trim(),
          description: formDescription.value.trim(),
        },
      },
      "Your gift idea is saved",
    )
  )
    modal.value = null;
}
async function reserve(item: Item) {
  formDate.value = data.today;
  formError.value = "";
  editing.value = item;
  modal.value = "reserve";
}
async function saveReservation() {
  if (!editing.value) return;
  const error = validateDate(formDate.value, data.today);
  if (error) {
    formError.value = error;
    return;
  }
  if (
    await run(
      { type: "reserve", itemId: editing.value.id, date: formDate.value },
      "Gift reserved — the surprise is safe",
    )
  )
    modal.value = null;
}
async function sendRequest(id: string) {
  if (await run({ type: "request", to: id }, "Friend request sent")) modal.value = null;
}
function nameFor(id: string) {
  return data.users.find((user) => user.id === id)?.name ?? "A friend";
}
function isAuth() {
  return ["/sign-in", "/sign-up", "/verify-email", "/verified"].includes(path.value);
}
</script>

<template>
  <div v-if="isAuth()" class="auth-page">
    <section class="auth-story">
      <RouterLink to="/" class="brand"
        ><span class="brand-mark">🎁</span>gifter<span class="brand-dot">.</span></RouterLink
      >
      <div>
        <h1>A little thought.<br />A lot of happiness.</h1>
        <p>Make room for meaningful gifts and happy surprises.</p>
        <div class="gift-art" aria-hidden="true">🎁</div>
      </div>
      <span>Made for the people who make your world.</span>
    </section>
    <section class="auth-form">
      <span class="prototype-badge"><span />Frontend-only demo</span
      ><template v-if="path === '/verify-email' || path === '/verified'"
        ><h1>{{ path === "/verify-email" ? "Check your inbox" : "You’re all set!" }}</h1>
        <p>
          {{
            path === "/verify-email"
              ? "In the real app, you’d get a verification link by email. No email is sent in this prototype."
              : "Your mock email verification is complete. A little joy awaits."
          }}
        </p>
        <RouterLink v-if="path === '/verify-email'" to="/verified" class="button primary"
          >Simulate email verification →</RouterLink
        ><RouterLink v-else to="/" class="button primary">Let’s get gifting →</RouterLink></template
      ><template v-else
        ><h1>{{ path === "/sign-in" ? "Welcome back." : "Good giving starts here." }}</h1>
        <p>Your people. Your wishes. Your little surprises.</p>
        <form
          @submit.prevent="path === '/sign-up' ? router.push('/verify-email') : router.push('/')"
        >
          <label
            >Email address<input
              required
              type="email"
              placeholder="alex@example.com"
              v-model="search" /></label
          ><label
            >Password<input
              required
              type="password"
              minlength="8"
              placeholder="At least 8 characters" /></label
          ><button class="button primary auth-submit">
            {{ path === "/sign-in" ? "Sign in" : "Create account" }}
          </button>
        </form>
        <p class="auth-alternate">
          <RouterLink :to="path === '/sign-in' ? '/sign-up' : '/sign-in'">{{
            path === "/sign-in"
              ? "New to Gifter? Join the circle"
              : "Already have an account? Sign in"
          }}</RouterLink>
        </p>
        <div class="auth-demo">
          Mock sign-in: use <strong>alex@example.com</strong> with any password of 8+ characters.
          <RouterLink to="/">Explore the demo</RouterLink>.
        </div></template
      >
    </section>
  </div>

  <div v-else class="app-shell">
    <aside class="sidebar">
      <RouterLink to="/" class="brand"
        ><span class="brand-mark">🎁</span>gifter<span class="brand-dot">.</span></RouterLink
      >
      <div class="sidebar-label">A LITTLE THOUGHT GOES A LONG WAY</div>
      <nav aria-label="Main navigation">
        <RouterLink
          v-for="entry in [
            { to: '/', label: 'Home', icon: '⌂' },
            { to: '/wishlist', label: 'My wishlist', icon: '♡' },
            { to: '/friends', label: 'Friends', icon: '♧' },
            { to: '/reservations', label: 'My reservations', icon: '▣' },
            { to: '/history', label: 'Gift history', icon: '◷' },
          ]"
          :key="entry.to"
          :to="entry.to"
          class="nav-link"
          :class="{ active: path === entry.to }"
          ><span class="nav-icon">{{ entry.icon }}</span
          >{{ entry.label
          }}<span v-if="entry.to === '/friends'" class="nav-count">{{
            incoming.length || ""
          }}</span></RouterLink
        >
      </nav>
      <div class="sidebar-bottom">
        <div class="surprise-note">
          <span class="small-heart">♡</span>
          <h3>It’s the thought that counts.</h3>
          <p>A little listening. A little planning.<br />A whole lot of happiness.</p>
        </div>
        <div class="demo-account">
          <div class="eyebrow">DEMO ACCOUNT</div>
          <label class="account-select"
            ><span class="avatar" :class="currentUser.color">{{ currentUser.initials }}</span
            ><select aria-label="Switch mock account" v-model="who">
              <option v-for="user in data.users" :key="user.id" :value="user.id">
                {{ user.name }}
              </option>
            </select></label
          ><span class="demo-caption">Switch accounts to explore both sides.</span>
        </div>
      </div>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <div class="breadcrumb">Your little corner of giving <span>✧</span></div>
        <div class="top-actions">
          <span class="prototype-badge"><span />Interactive demo</span
          ><RouterLink to="/sign-in" class="icon-button" aria-label="Sign out">↪</RouterLink
          ><span class="avatar" :class="currentUser.color">{{ currentUser.initials }}</span>
        </div>
      </header>
      <main>
        <template v-if="path === '/'"
          ><div class="page-heading">
            <div>
              <div class="eyebrow">THOUGHTFUL GIVING, SIMPLIFIED</div>
              <h1>{{ pageTitle }}</h1>
              <p>{{ pageDescription }}</p>
            </div>
          </div>
          <section class="welcome-card">
            <div class="welcome-copy">
              <span class="pill">✦ Less guessing. More joy.</span>
              <h2>Great gifts.<br />Even better feelings.</h2>
              <p>
                Discover what your friends would love, save a little surprise, and make their day.
              </p>
              <RouterLink to="/wishlist" class="button primary">＋ Add to my wishlist</RouterLink>
            </div>
            <div class="gift-art" aria-hidden="true">🎁</div>
          </section>
          <div class="stats-grid">
            <RouterLink to="/friends" class="stat-card"
              ><span class="stat-icon sage">♧</span>
              <div>
                <strong>{{ people.length }}</strong><span>Friends to celebrate</span>
              </div>
              <span>→</span></RouterLink
            ><RouterLink to="/wishlist" class="stat-card"
              ><span class="stat-icon peach">♡</span>
              <div>
                <strong>{{
                  data.items.filter((item) => item.owner === who && item.kind === "wish").length
                }}</strong><span>Wishes on your list</span>
              </div>
              <span>→</span></RouterLink
            ><RouterLink to="/reservations" class="stat-card"
              ><span class="stat-icon lavender">▣</span>
              <div>
                <strong>{{ reservations.length }}</strong><span>Little surprises planned</span>
              </div>
              <span>→</span></RouterLink
            >
          </div>
          <section class="section">
            <div class="section-heading">
              <div>
                <h2>
                  Your friends’ wishlists <span class="count-chip">{{ people.length }}</span>
                </h2>
                <p>A peek at what would make them smile.</p>
              </div>
              <RouterLink to="/friends" class="text-link">All friends →</RouterLink>
            </div>
            <div class="friends-grid">
              <RouterLink
                v-for="(person, index) in people"
                :key="person.id"
                :to="`/friend/${person.id}`"
                class="friend-card"
                ><div class="friend-cover" :class="person.color">
                  <span class="cover-doodle">{{ ["✿", "☕", "✧", "♫"][index % 4] }}</span>
                </div>
                <div class="friend-card-body">
                  <span class="avatar large" :class="person.color">{{ person.initials }}</span>
                  <h3>{{ person.name }}</h3>
                  <span class="friend-subtitle">{{ person.bio.split(",")[0] }}</span>
                  <div class="wish-count">
                    🎁
                    {{
                      data.items.filter((item) => item.owner === person.id && item.kind === "wish")
                        .length
                    }}
                    wishes to discover
                  </div>
                  <span class="card-link">View wishlist →</span>
                </div></RouterLink
              >
            </div>
            <div v-if="!people.length" class="empty">
              <h3>Good gifts start with good friends</h3>
              <p>Send a friend request to start sharing wishlists.</p>
              <RouterLink to="/friends" class="button primary">Add a friend</RouterLink>
            </div>
          </section></template
        >

        <template v-else-if="path === '/wishlist' || path.startsWith('/friend/')"
          ><div class="page-heading">
            <div>
              <div class="eyebrow">
                {{ ownProfile ? "YOUR WISHES, YOUR WAY" : "A LITTLE INSPIRATION" }}
              </div>
              <h1>{{ ownProfile ? "My wishlist" : `${profile?.name ?? "Friend"}’s wishlist` }}</h1>
              <p>
                {{ ownProfile ? "A few ideas for the people who love you." : (profile?.bio ?? "") }}
              </p>
            </div>
            <button v-if="ownProfile" class="button primary" @click="openWish()">
              ＋ Add a gift idea
            </button>
          </div>
          <div v-if="!profile" class="empty"><h3>Friend not found</h3></div>
          <div v-else-if="!ownProfile && !isFriend(data, who, profileId)" class="empty">
            <h3>A friendship comes first</h3>
            <p>Only accepted friends can see each other’s wishlists.</p>
            <RouterLink to="/friends" class="button primary">Go to friends</RouterLink>
          </div>
          <template v-else
            ><section v-if="!ownProfile" class="profile-strip">
              <span class="avatar large" :class="profile.color">{{ profile.initials }}</span>
              <div>
                <h2>{{ profile.name }}</h2>
                <p>{{ profile.bio }}</p>
              </div>
              <div class="profile-counts">
                <span
                  ><strong>{{ wishes.length }}</strong> wishes</span
                >
              </div>
            </section>
            <div class="item-list">
              <article v-for="item in wishes" :key="item.id" class="item-card">
                <span class="item-icon peach">🎁</span>
                <div class="item-content">
                  <h3>{{ item.name }}</h3>
                  <p>{{ item.description || "A little something they would love." }}</p>
                </div>
                <div class="item-actions">
                  <template v-if="!ownProfile"
                    ><span class="availability" :class="{ taken: item.reserved }">{{
                      item.reserved ? "Reserved" : "Available"
                    }}</span
                    ><button
                      v-if="!item.reserved"
                      class="button primary small"
                      @click="reserve(item)"
                    >
                      Reserve gift
                    </button></template
                  >
                  <div v-else class="edit-actions">
                    <button
                      class="icon-button"
                      :aria-label="`Edit ${item.name}`"
                      @click="openWish(item)"
                    >
                      ✎</button
                    ><button
                      class="icon-button"
                      :aria-label="`Delete ${item.name}`"
                      @click="run({ type: 'deleteItem', id: item.id }, 'Gift removed')"
                    >
                      ×
                    </button>
                  </div>
                </div>
              </article>
            </div>
            <div v-if="!wishes.length" class="empty">
              <h3>
                {{ ownProfile ? "Your list is a little quiet" : "Nothing on the list just yet" }}
              </h3>
              <p>
                {{
                  ownProfile
                    ? "Add a gift idea to help your friends find something you’ll love."
                    : "Check back later for a little inspiration."
                }}
              </p>
            </div></template
          ></template
        >

        <template v-else-if="path === '/friends'"
          ><div class="page-heading">
            <div>
              <div class="eyebrow">YOUR PEOPLE</div>
              <h1>{{ pageTitle }}</h1>
              <p>{{ pageDescription }}</p>
            </div>
            <button
              class="button primary"
              @click="
                modal = 'friend';
                search = '';
              "
            >
              ＋ Add a friend
            </button>
          </div>
          <div class="section-heading">
            <h2>
              Your friends <span class="count-chip">{{ people.length }}</span>
            </h2>
          </div>
          <div class="people-grid">
            <RouterLink
              v-for="person in people"
              :key="person.id"
              :to="`/friend/${person.id}`"
              class="person-card"
              ><span class="avatar large" :class="person.color">{{ person.initials }}</span>
              <div>
                <h3>{{ person.name }}</h3>
                <p>{{ person.bio }}</p>
                <span class="text-link">Explore wishlist →</span>
              </div></RouterLink
            >
          </div>
          <div v-if="!people.length" class="empty">
            <h3>Your circle starts here</h3>
            <p>Add a friend and find out what would make them smile.</p>
          </div>
          <section class="section">
            <div class="section-heading">
              <h2>
                Friend requests <span class="count-chip">{{ incoming.length }}</span>
              </h2>
            </div>
            <div v-for="request in incoming" :key="request.id" class="request-row">
              <span class="avatar">{{
                data.users.find((user) => user.id === request.from)?.initials
              }}</span>
              <div>
                <h3>{{ nameFor(request.from) }}</h3>
                <p>Would love to connect with you</p>
              </div>
              <button
                class="button primary small"
                :disabled="busy"
                @click="
                  run({ type: 'respond', id: request.id, accept: true }, 'You’re now friends!')
                "
              >
                Accept</button
              ><button
                class="button secondary small"
                :disabled="busy"
                @click="run({ type: 'respond', id: request.id, accept: false }, 'Request declined')"
              >
                Decline
              </button>
            </div>
            <div v-if="!incoming.length" class="quiet-empty">
              You’re all caught up. No incoming requests.
            </div>
            <h3 class="subsection-title">Sent requests</h3>
            <div v-for="request in outgoing" :key="request.id" class="request-row">
              <span class="avatar">{{
                data.users.find((user) => user.id === request.to)?.initials
              }}</span>
              <div>
                <h3>{{ nameFor(request.to) }}</h3>
                <p>Waiting for their acceptance</p>
              </div>
              <span class="pill">Pending</span>
            </div>
          </section></template
        >

        <template v-else-if="path === '/reservations'"
          ><div class="page-heading">
            <div>
              <div class="eyebrow">MY GIFT PLANS</div>
              <h1>{{ pageTitle }}</h1>
              <p>{{ pageDescription }}</p>
            </div>
          </div>
          <div class="mock-clock">
            <span>DEMO DATE</span
            ><label
              >Set date
              <input
                type="date"
                :value="data.today"
                @change="
                  run(
                    { type: 'today', date: ($event.target as HTMLInputElement).value },
                    'Demo date updated',
                  )
                "
            /></label>
          </div>
          <div class="reservation-grid">
            <article v-for="item in reservations" :key="item.id" class="reservation-card">
              <div class="reservation-recipient">
                <span class="avatar">{{
                  data.users.find((user) => user.id === item.recipient)?.initials
                }}</span><span
                  >For <strong>{{ nameFor(item.recipient) }}</strong></span
                ><span class="pill">{{ status(item, data.today) }}</span>
              </div>
              <h2>{{ item.name }}</h2>
              <p>{{ item.description }}</p>
              <div class="reservation-date">
                Planned handover <strong>{{ item.date }}</strong>
              </div>
              <div class="dialog-actions">
                <button
                  class="button secondary"
                  @click="run({ type: 'cancel', id: item.id }, 'Reservation cancelled')"
                >
                  Cancel reservation</button
                ><button
                  v-if="status(item, data.today) === 'pending'"
                  class="button primary"
                  @click="
                    run(
                      { type: 'confirm', id: item.id },
                      'A happy moment added to your gift history',
                    )
                  "
                >
                  Confirm handover
                </button>
              </div>
            </article>
          </div>
          <div v-if="!reservations.length" class="empty">
            <h3>No gifts planned yet</h3>
            <p>Explore a friend’s wishlist to find a thoughtful surprise.</p>
            <RouterLink to="/friends" class="button primary">Find a gift</RouterLink>
          </div></template
        >

        <template v-else-if="path === '/history'"
          ><div class="page-heading">
            <div>
              <div class="eyebrow">MY GIFT HISTORY</div>
              <h1>{{ pageTitle }}</h1>
              <p>{{ pageDescription }}</p>
            </div>
          </div>
          <div class="info-banner">
            🔒
            <span
              >Only you can see these details. Friends see aggregate counts, never the gifts or
              people in your history.</span
            >
          </div>
          <div class="history-columns">
            <section
              v-for="[kind, list] in [
                ['given', historyGiven],
                ['received', historyReceived],
              ]"
              :key="kind"
            >
              <div class="section-heading">
                <h2>
                  Gifts {{ kind }} <span class="count-chip">{{ list.length }}</span>
                </h2>
              </div>
              <article v-for="item in list" :key="item.id" class="history-card">
                <span class="item-icon sage">🎁</span>
                <h3>{{ item.name }}</h3>
                <p>{{ item.description }}</p>
                <div class="reservation-recipient">
                  {{ kind === "given" ? "To" : "From" }}
                  <strong>{{ nameFor(kind === "given" ? item.recipient : item.by) }}</strong>
                </div>
                <span class="muted">{{ item.date }}</span>
              </article>
              <div v-if="!list.length" class="empty">
                <h3>The story is just beginning</h3>
                <p>Confirmed gifts will appear here. A little joy is on its way.</p>
              </div>
            </section>
          </div></template
        >

        <template v-else
          ><div class="empty">
            <h3>Page not found</h3>
            <RouterLink to="/" class="button primary">Go home</RouterLink>
          </div></template
        >
      </main>
      <footer>
        <span>🎁 Made for thoughtful giving.</span
        ><span>Frontend demo · No real authentication or privacy protection</span>
      </footer>
    </div>
    <div v-if="notice" class="toast-message" role="status">{{ notice }}</div>
    <div v-if="modal" class="modal-backdrop" @click.self="modal = null">
      <section class="gifter-dialog">
        <button class="dialog-close" @click="modal = null" aria-label="Close">×</button
        ><template v-if="modal === 'wish'"
          ><h2>{{ editing?.id ? "Edit your gift idea" : "Add to your wishlist" }}</h2>
          <p>A little detail can help your friends find the perfect thing.</p>
          <form @submit.prevent="saveWish">
            <label>Gift name<input v-model="formName" required maxlength="100" autofocus /></label
            ><label>A little more detail<textarea v-model="formDescription" rows="3" /></label>
            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
            <div class="dialog-actions">
              <button type="button" class="button secondary" @click="modal = null">Cancel</button
              ><button class="button primary" :disabled="busy">Save gift idea</button>
            </div>
          </form></template
        ><template v-else-if="modal === 'reserve'"
          ><h2>Keep the gift a surprise</h2>
          <p>Choose when you plan to hand over {{ editing?.name }}.</p>
          <form @submit.prevent="saveReservation">
            <label
              >Planned handover date<input
                v-model="formDate"
                type="date"
                :min="data.today"
                :max="maxDate(data.today)"
                required
            /></label>
            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
            <div class="dialog-actions">
              <button type="button" class="button secondary" @click="modal = null">Cancel</button
              ><button class="button primary" :disabled="busy">Reserve gift</button>
            </div>
          </form></template
        ><template v-else
          ><h2>Find your people</h2>
          <p>Search by name or email. Wishlists are shared only after acceptance.</p>
          <label class="search-field"
            >⌕<input
              v-model="search"
              autofocus
              aria-label="Search by name or email"
              placeholder="Search by name or email"
          /></label>
          <div class="search-results">
            <div v-for="person in matches" :key="person.id" class="search-result">
              <span class="avatar" :class="person.color">{{ person.initials }}</span>
              <div>
                <h3>{{ person.name }}</h3>
                <p>{{ person.email }}</p>
              </div>
              <button
                class="button primary small"
                :disabled="
                  busy ||
                  data.friendships.some(
                    (item) =>
                      (item.from === who && item.to === person.id) ||
                      (item.to === who && item.from === person.id),
                  )
                "
                @click="sendRequest(person.id)"
              >
                Send request
              </button>
            </div>
          </div></template
        >
      </section>
    </div>
  </div>
</template>
