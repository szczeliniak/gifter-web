<script setup lang="ts">
import { icons, type IconName } from "../lib/icons";

// Takes the size and colour of the text around it. The text or an aria-label says what it means.
defineProps<{ name: IconName }>();
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    class="inline-block size-[1em] shrink-0"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="icons[name]" />
  </svg>
</template>
