<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from "vue-router";
import type { Color } from "../lib/gifter";
import { tones } from "../lib/tones";
import AppCard from "./AppCard.vue";
import type { IconName } from "../lib/icons";
import AppIcon from "./AppIcon.vue";

defineProps<{
  to: RouteLocationRaw;
  icon: IconName;
  tone: Color;
  value: number;
  label: string;
}>();
</script>

<template>
  <AppCard
    :as="RouterLink"
    :to="to"
    class="flex items-center gap-[13px] px-[18px] py-[21px] shadow-card max-lg:gap-2.5 max-lg:px-[13px] max-lg:py-[17px] max-md:block max-md:px-2.5 max-md:py-3.5"
  >
    <span
      class="grid size-[43px] shrink-0 place-items-center rounded-[12px] text-[20px] max-lg:size-[35px] max-md:mb-2.5 max-md:size-[30px] max-md:rounded-lg"
      :class="tones[tone]"
      aria-hidden="true"
    >
      <AppIcon :name="icon" />
    </span>
    <div>
      <strong class="block font-heading text-[23px] leading-[1.2] font-[750] max-md:text-[20px]">
        {{ value }}
      </strong>
      <span class="mt-1.5 block text-2xs text-muted-foreground max-md:min-h-8 max-md:leading-[1.6]">
        {{ label }}
      </span>
    </div>
    <span aria-hidden="true">→</span>
  </AppCard>
</template>
