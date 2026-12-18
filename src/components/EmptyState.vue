<script setup lang="ts">
defineProps<{
  title: string;
  description?: string;
  /** A single muted line for an empty list inside a section. */
  compact?: boolean;
}>();
</script>

<template>
  <section
    class="rounded-[12px] border border-dashed bg-card text-primary"
    :class="compact ? 'p-[23px]' : 'px-[25px] py-[55px] text-center'"
  >
    <p
      :class="
        compact
          ? 'text-sm text-muted-foreground'
          : 'font-heading text-[17px] font-bold text-foreground'
      "
    >
      {{ title }}
    </p>
    <p v-if="description" class="mt-2.5 mb-5 text-sm">{{ description }}</p>
    <slot />
  </section>
</template>
