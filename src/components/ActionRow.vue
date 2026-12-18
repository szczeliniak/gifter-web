<script setup lang="ts">
defineProps<{ start?: boolean }>();
</script>

<template>
  <div
    class="mt-2 flex flex-wrap gap-2.5 max-md:gap-2"
    :class="start ? 'justify-start' : 'justify-end'"
  >
    <slot />
  </div>
</template>
