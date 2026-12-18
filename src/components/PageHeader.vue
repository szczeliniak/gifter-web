<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; description: string }>();
</script>

<template>
  <header
    class="mb-[27px] flex items-center justify-between gap-5 max-md:mb-[22px] max-md:flex-col max-md:items-start max-md:gap-[17px]"
  >
    <div>
      <div v-if="eyebrow" class="mb-3 text-2xs font-[650] tracking-[1.8px] text-primary">
        {{ eyebrow }}
      </div>
      <h1>{{ title }}</h1>
      <p>{{ description }}</p>
    </div>
    <div v-if="$slots['actions']"><slot name="actions" /></div>
  </header>
</template>
