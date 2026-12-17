import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import { defineComponent, h } from "vue";
import App from "./App.vue";
import "./styles.css";

// App.vue owns the shared shell and renders its screen from the current route.
// Route records still need a component for Vue Router's normalized matcher.
const RouteMarker = defineComponent({
  name: "RouteMarker",
  setup: () => () => h("span", { hidden: true }),
});
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", alias: "/home", component: RouteMarker },
    { path: "/wishlist", component: RouteMarker },
    { path: "/friends", component: RouteMarker },
    { path: "/friend/:id", component: RouteMarker },
    { path: "/reservations", component: RouteMarker },
    { path: "/history", component: RouteMarker },
    { path: "/sign-in", component: RouteMarker },
    { path: "/sign-up", component: RouteMarker },
    { path: "/verify-email", component: RouteMarker },
    { path: "/verified", component: RouteMarker },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

createApp(App).use(router).mount("#app");
