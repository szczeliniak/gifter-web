<script setup lang="ts">
import { RouterLink } from "vue-router";
import type { ListedFriend } from "../lib/gifter";
import { wishlistRoute } from "../lib/routes";
import { useI18n } from "../i18n";
import AppCard from "./AppCard.vue";
import TextLink from "./TextLink.vue";
import UserAvatar from "./UserAvatar.vue";

defineProps<{ friend: ListedFriend }>();
const { t } = useI18n();
</script>

<template>
  <!-- A control may not sit inside a link, so the actions stand next to it. -->
  <AppCard class="flex items-start">
    <RouterLink
      :to="wishlistRoute(friend.id)"
      class="flex min-w-0 flex-1 items-center gap-[15px] rounded-[12px] p-[23px] max-md:p-[17px]"
    >
      <UserAvatar :name="friend.name" :color="friend.color" size="large" />
      <div class="min-w-0">
        <h3 class="wrap-anywhere">{{ friend.name }}</h3>
        <p class="mt-1 text-xs wrap-anywhere">{{ friend.email }}</p>
        <p class="mt-1.5 mb-3 text-xs">{{ friend.bio }}</p>
        <TextLink>{{ t("friends.explore") }}</TextLink>
      </div>
    </RouterLink>
    <div v-if="$slots['actions']" class="pt-2 pr-2"><slot name="actions" /></div>
  </AppCard>
</template>
