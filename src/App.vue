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
import { returnTarget, signInRoute } from "./lib/routes";

const router = useRouter();
const { signedIn, expired } = useSession();

useDocumentMeta();

watch(signedIn, (isSignedIn) => {
  const { meta, fullPath, query } = router.currentRoute.value;
  // The page is remembered only for an expired session: after a sign-out the next user may be another.
  if (!isSignedIn && meta.requiresAuth) {
    void router.push(signInRoute(expired.value ? fullPath : undefined));
  }
  if (isSignedIn && meta.guestOnly) void router.push(returnTarget(query["redirect"]));
});
</script>
