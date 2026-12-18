import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "./styles.css";

createApp(App).use(router).mount("#app");
