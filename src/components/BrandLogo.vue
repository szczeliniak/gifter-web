<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from "vue-router";
import BowIcon from "./BowIcon.vue";

defineProps<{ to: RouteLocationRaw }>();
</script>

<template>
  <RouterLink
    :to="to"
    class="flex items-center gap-[11px] font-heading text-[34px] font-extrabold tracking-[-1.8px] max-md:gap-2 max-md:text-[26px]"
  >
    <span
      aria-hidden="true"
      class="grid h-[43px] w-10 place-items-center rounded-[13px] bg-primary text-primary-foreground max-md:h-8 max-md:w-[31px] max-md:rounded-[9px]"
    >
      <BowIcon class="text-[30px] max-md:text-[23px]" />
    </span>
    gifter
    <span class="-ml-3 text-primary">.</span>
  </RouterLink>
</template>
