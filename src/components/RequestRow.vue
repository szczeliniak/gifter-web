<script setup lang="ts">
import type { Color } from "../lib/gifter";
import AppCard from "./AppCard.vue";
import UserAvatar from "./UserAvatar.vue";

defineProps<{ name: string; color?: Color | undefined; detail?: string | undefined }>();
</script>

<template>
  <AppCard
    class="mb-[11px] flex items-center gap-3 px-5 py-[17px] max-md:flex-wrap max-md:p-[15px]"
  >
    <UserAvatar :name="name" :color="color" />
    <div class="min-w-0 flex-1 max-md:min-w-[calc(100%-55px)]">
      <h3 class="wrap-anywhere">{{ name }}</h3>
      <p v-if="detail" class="mt-1 text-xs">{{ detail }}</p>
    </div>
    <slot />
  </AppCard>
</template>
