<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from "vue-router";
import { useSession } from "../composables/useSession";
import type { IconName } from "../lib/icons";
import AppIcon from "./AppIcon.vue";
import { useI18n, type MessageKey } from "../i18n";
import BrandLogo from "./BrandLogo.vue";
import UserAvatar from "./UserAvatar.vue";

const { currentUser } = useSession();
const { t } = useI18n();
const links: { to: RouteLocationRaw; icon: IconName; label: MessageKey }[] = [
  { to: { name: "home" }, icon: "home", label: "nav.home" },
  { to: { name: "wishlist" }, icon: "wishlist", label: "nav.wishlist" },
  { to: { name: "friends" }, icon: "friends", label: "nav.friends" },
  { to: { name: "reservations" }, icon: "reservations", label: "nav.reservations" },
  { to: { name: "history" }, icon: "history", label: "nav.history" },
];
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-30 flex w-[240px] flex-col border-r bg-card px-6 pt-[38px] pb-[22px] max-lg:w-[210px] max-lg:px-[18px] max-lg:py-[30px] max-md:static max-md:block max-md:h-auto max-md:w-full max-md:border-r-0 max-md:border-b max-md:px-5 max-md:pt-3.5 max-md:pb-0 xl:w-[260px]"
  >
    <BrandLogo :to="{ name: 'home' }" />
    <div
      class="mt-[17px] mb-[42px] text-2xs leading-[1.6] tracking-[1px] text-muted-foreground max-md:hidden"
    >
      {{ t("nav.tagline") }}
    </div>
    <nav
      class="flex flex-col gap-[9px] max-md:-mx-1.5 max-md:mt-[17px] max-md:flex-row max-md:gap-1 max-md:pb-2.5"
      :aria-label="t('nav.label')"
    >
      <RouterLink
        v-for="link in links"
        :key="link.label"
        :to="link.to"
        class="flex items-center gap-[13px] rounded-[9px] px-3.5 py-[13px] text-md font-[550] text-muted-foreground transition-[background-color] duration-200 hover:bg-muted max-md:min-w-0 max-md:flex-1 max-md:text-center max-md:leading-[1.3] max-md:flex-col max-md:gap-1.5 max-md:px-0.5 max-md:py-[9px] max-md:text-2xs [&.active]:bg-accent [&.active]:font-[650] [&.active]:text-primary"
      >
        <span class="w-5 text-center text-[20px] leading-none" aria-hidden="true">
          <AppIcon :name="link.icon" />
        </span>
        {{ t(link.label) }}
      </RouterLink>
    </nav>
    <div
      class="mt-auto pt-5 max-md:absolute max-md:top-[15px] max-md:right-5 max-md:m-0 max-md:p-0"
    >
      <RouterLink
        v-if="currentUser"
        :to="{ name: 'profile' }"
        class="flex items-center gap-[9px] border-t pt-5 text-sm font-semibold hover:text-primary max-md:border-0 max-md:p-0 [&.active]:text-primary"
      >
        <UserAvatar
          class="max-md:size-7 max-md:text-2xs"
          :name="currentUser.name"
          :color="currentUser.color"
        />
        <span>{{ currentUser.name }}</span>
        <span class="sr-only">– {{ t("nav.profile") }}</span>
      </RouterLink>
    </div>
  </aside>
</template>
