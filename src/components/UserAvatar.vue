<script setup lang="ts">
import { computed } from "vue";
import type { Color } from "../lib/gifter";
import { tones } from "../lib/tones";

const props = withDefaults(
  defineProps<{ name: string; color?: Color | undefined; size?: "small" | "default" | "large" }>(),
  { color: "PEACH", size: "default" },
);
const sizes = {
  small: "size-[29px] text-2xs",
  default: "size-[35px] text-xs",
  large: "size-[55px] border-4 border-card text-[17px]",
};
const initials = computed(() =>
  props.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join(""),
);
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center rounded-full font-[650]"
    :class="[tones[color], sizes[size]]"
    aria-hidden="true"
  >
    {{ initials }}
  </span>
</template>
