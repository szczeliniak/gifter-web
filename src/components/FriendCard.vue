<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import type { DashboardFriend } from "../lib/gifter";
import { wishlistRoute } from "../lib/routes";
import { useI18n } from "../i18n";
import { tones } from "../lib/tones";
import AppCard from "./AppCard.vue";
import BowIcon from "./BowIcon.vue";
import TextLink from "./TextLink.vue";
import UserAvatar from "./UserAvatar.vue";
import AppIcon from "./AppIcon.vue";

const props = defineProps<{ friend: DashboardFriend }>();
const { t, plural } = useI18n();

const doodles = ["flower", "cup", "star", "music"] as const;
const doodle = computed(() => {
  const sum = [...props.friend.id].reduce((total, char) => total + char.charCodeAt(0), 0);
  return doodles[sum % doodles.length] ?? "flower";
});
</script>

<template>
  <AppCard
    :as="RouterLink"
    :to="wishlistRoute(friend.id)"
    class="overflow-hidden shadow-card transition-[translate] duration-200 hover:-translate-y-1"
  >
    <div
      class="relative h-[76px] overflow-hidden opacity-80 max-lg:h-[85px] max-md:h-[71px] xl:h-[95px]"
      :class="tones[friend.color]"
      aria-hidden="true"
    >
      <span class="absolute top-1.5 right-[25px] text-[42px] opacity-40 [transform:rotate(-13deg)]">
        <AppIcon :name="doodle" />
      </span>
    </div>
    <div class="relative px-[15px] pb-4 max-md:px-3 max-md:pb-3.5 xl:px-[21px] xl:pb-5">
      <UserAvatar
        class="relative -mt-6 mb-[9px]"
        :name="friend.name"
        :color="friend.color"
        size="large"
      />
      <h3 class="text-sm tracking-[-0.25px] max-md:text-xs">{{ friend.name }}</h3>
      <span class="mt-1 block truncate text-2xs text-muted-foreground">{{ friend.email }}</span>
      <span class="mt-[5px] block h-[22px] truncate text-2xs text-muted-foreground">
        {{ friend.bio }}
      </span>
      <div
        class="mb-[13px] flex items-center gap-1.5 border-b pt-[13px] pb-[15px] text-2xs text-muted-foreground"
      >
        <BowIcon class="text-sm" />
        {{ friend.wishCount }} {{ plural("dashboard.wishesToDiscover", friend.wishCount) }}
      </div>
      <TextLink>{{ t("dashboard.viewWishlist") }}</TextLink>
    </div>
  </AppCard>
</template>
