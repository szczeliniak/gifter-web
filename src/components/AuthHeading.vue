<script setup lang="ts">
// Heading of a guest page, placed in AuthLayout.
defineProps<{ title: string; description: string }>();
</script>

<template>
  <h1 class="mb-3">{{ title }}</h1>
  <p class="mb-[25px] text-md">{{ description }}</p>
</template>
