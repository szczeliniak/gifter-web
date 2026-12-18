<template>
  <RouterView />
  <ToastHost />
</template>
<script setup lang="ts">
import { watch } from "vue";
import { useRouter } from "vue-router";
import ToastHost from "./components/ToastHost.vue";
import { useDocumentMeta } from "./composables/useDocumentMeta";
import { useSession } from "./composables/useSession";

const router = useRouter();
const { signedIn } = useSession();

useDocumentMeta();

// Signing in or out, here or in another tab, moves the user off a page they may no longer see.
watch(signedIn, (isSignedIn) => {
  const { meta } = router.currentRoute.value;
  if (!isSignedIn && meta.requiresAuth) void router.push({ name: "sign-in" });
  if (isSignedIn && meta.guestOnly) void router.push({ name: "home" });
});
</script>
