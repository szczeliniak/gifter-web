<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { RouterView, useRoute } from "vue-router";
import { useSession } from "../composables/useSession";
import { signOutAndRevoke } from "../services/api";
import { useI18n } from "../i18n";
import AppSidebar from "../components/AppSidebar.vue";
import IconButton from "../components/IconButton.vue";
import LanguageSwitcher from "../components/LanguageSwitcher.vue";
import AppIcon from "../components/AppIcon.vue";

const { currentUser } = useSession();
const { t } = useI18n();
const route = useRoute();
const content = ref<HTMLElement | null>(null);

const focusContent = () => content.value?.focus();

// A new page does not move focus by itself, which would leave it on the link in the navigation.
watch(
  () => route.path,
  () => void nextTick(focusContent),
);

// Another tab may replace the account without this one seeing the sign-out, e.g. while it is frozen.
// The page then loads again. Signing out keeps the key, so the page being left does not reload.
const pageOwner = ref(currentUser.value?.id ?? "");
watch(
  () => currentUser.value?.id,
  (id) => {
    if (id) pageOwner.value = id;
  },
);
</script>

<template>
  <div class="flex min-h-screen max-md:flex-col">
    <a
      href="#content"
      class="sr-only rounded-md bg-card font-semibold text-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2"
      @click.prevent="focusContent"
    >
      {{ t("common.skipToContent") }}
    </a>
    <AppSidebar />
    <div
      class="ml-[240px] flex min-w-0 flex-1 flex-col max-lg:ml-[210px] max-md:ml-0 xl:ml-[260px]"
    >
      <header
        class="flex h-[82px] items-center justify-end border-b bg-card px-[42px] max-lg:px-[27px] max-md:h-[52px] max-md:px-5"
      >
        <div class="flex items-center gap-[18px] max-md:gap-2">
          <LanguageSwitcher class="max-md:[&>span]:hidden" />
          <IconButton
            class="size-10 items-center justify-center p-0! max-md:p-[5px]!"
            :aria-label="t('common.signOut')"
            @click="signOutAndRevoke"
          >
            <AppIcon name="signOut" class="text-[18px]" />
          </IconButton>
        </div>
      </header>
      <main
        id="content"
        ref="content"
        tabindex="-1"
        class="outline-none mx-auto w-full max-w-[1320px] flex-1 px-[42px] pt-[43px] pb-[34px] max-lg:px-[27px] max-lg:py-8 max-md:px-5 max-md:pt-[27px] max-md:pb-[30px] xl:pt-[50px]"
      >
        <RouterView :key="pageOwner" />
      </main>
      <footer
        class="border-t px-[42px] py-5 text-2xs text-muted-foreground max-md:px-5 max-md:py-[18px]"
      >
        {{ t("footer") }}
      </footer>
    </div>
  </div>
</template>
