<script setup lang="ts">
withDefaults(defineProps<{ tone?: "default" | "hero" | "muted" | "sage" }>(), {
  tone: "default",
});

const tones = {
  default: "bg-card text-muted-foreground",
  hero: "bg-[color-mix(in_oklch,var(--color-card)_60%,transparent)] text-peach-ink",
  muted: "bg-secondary text-muted-foreground",
  sage: "bg-sage text-sage-ink",
};
</script>

<template>
  <span
    class="inline-flex items-center gap-[7px] rounded-[20px] px-2.5 py-1.5 text-2xs font-medium"
    :class="tones[tone]"
  >
    <slot />
  </span>
</template>
