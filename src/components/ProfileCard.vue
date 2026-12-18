<script setup lang="ts">
import type { Color } from "../lib/gifter";
import AppCard from "./AppCard.vue";
import UserAvatar from "./UserAvatar.vue";

// Who a person is: avatar, name and description. More about them goes in the default slot.
defineProps<{ name: string; color: Color; bio: string }>();
</script>

<template>
  <AppCard class="flex items-center gap-[15px] p-[23px] max-md:p-[17px]">
    <UserAvatar :name="name" :color="color" size="large" />
    <div class="min-w-0">
      <h2 class="wrap-anywhere">{{ name }}</h2>
      <p v-if="bio" class="mt-1.5 text-xs whitespace-pre-line wrap-anywhere">{{ bio }}</p>
      <slot />
    </div>
  </AppCard>
</template>
