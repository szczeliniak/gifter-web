import { createRouter, createWebHistory, START_LOCATION } from "vue-router";
import type { MessageKey } from "./i18n";
import { useSession } from "./composables/useSession";
import GifterLayout from "./layouts/GifterLayout.vue";
import SignInView from "./views/SignInView.vue";
import DashboardView from "./views/DashboardView.vue";

declare module "vue-router" {
  interface RouteMeta {
    title?: MessageKey;
    requiresAuth?: boolean;
    guestOnly?: boolean;
  }
}

export const router = createRouter({
  history: createWebHistory(),
  linkExactActiveClass: "active",
  routes: [
    {
      path: "/",
      component: GifterLayout,
      meta: { requiresAuth: true },
      children: [
        { path: "", name: "home", component: DashboardView, meta: { title: "nav.home" } },
        // The sign-in page and the dashboard are the entry points, the rest loads on demand.
        {
          path: "wishlist",
          name: "wishlist",
          meta: { title: "nav.wishlist" },
          component: () => import("./views/WishlistView.vue"),
        },
        {
          path: "friends",
          name: "friends",
          meta: { title: "nav.friends" },
          component: () => import("./views/FriendsView.vue"),
        },
        {
          path: "users/:userId/wishlist",
          name: "user-wishlist",
          meta: { title: "title.userWishlist" },
          component: () => import("./views/WishlistView.vue"),
        },
        {
          path: "reservations",
          name: "reservations",
          meta: { title: "nav.reservations" },
          component: () => import("./views/ReservationsView.vue"),
        },
        {
          path: "history",
          name: "history",
          meta: { title: "nav.history" },
          component: () => import("./views/HistoryView.vue"),
        },
        {
          path: "profile",
          name: "profile",
          meta: { title: "nav.profile" },
          component: () => import("./views/ProfileView.vue"),
        },
      ],
    },
    {
      path: "/sign-in",
      name: "sign-in",
      component: SignInView,
      meta: { guestOnly: true, title: "account.signIn" },
    },
    {
      path: "/register",
      name: "register",
      component: () => import("./views/RegisterView.vue"),
      meta: { guestOnly: true, title: "account.register" },
    },
    {
      path: "/forgot-password",
      name: "forgot-password",
      component: () => import("./views/ForgotPasswordView.vue"),
      meta: { guestOnly: true, title: "title.forgotPassword" },
    },
    // Open to everyone, like the verification below: both are reached from a mail.
    {
      path: "/reset-password",
      name: "reset-password",
      meta: { title: "title.resetPassword" },
      component: () => import("./views/ResetPasswordView.vue"),
    },
    // Open to everyone: the link from the mail may be followed with a session already running.
    {
      path: "/verify-email",
      name: "verify-email",
      meta: { title: "title.verifyEmail" },
      component: () => import("./views/VerifyEmailView.vue"),
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  const { signedIn, currentUser } = useSession();

  if (to.meta.requiresAuth && !signedIn.value) return { name: "sign-in" };
  if (to.meta.guestOnly && signedIn.value) return { name: "home" };
  // The own list has one address, which the navigation highlights.
  if (to.name === "user-wishlist" && to.params["userId"] === currentUser.value?.id) {
    return { name: "wishlist" };
  }
  return true;
});

const missingFile =
  /dynamically imported module|Importing a module script failed|Unable to preload CSS/;

// A new deployment replaces the files a page opened before it still asks for, so the page is loaded
// again. Not on the first page: a file that is still missing would reload it without end.
router.onError((error, to, from) => {
  if (from === START_LOCATION || !(error instanceof Error)) return;
  if (missingFile.test(error.message)) window.location.assign(to.fullPath);
});
