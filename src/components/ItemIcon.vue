<script setup lang="ts">
import type { Color } from "../lib/gifter";
import { tones } from "../lib/tones";

// The glyph goes in the default slot.
defineProps<{ tone: Color }>();
</script>

<template>
  <span
    class="inline-flex size-[53px] shrink-0 items-center justify-center rounded-[13px] max-md:size-10 max-md:rounded-[9px]"
    :class="tones[tone]"
    aria-hidden="true"
  >
    <slot />
  </span>
</template>
