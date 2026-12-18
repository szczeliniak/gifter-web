<script setup lang="ts">
import AppButton from "./AppButton.vue";

defineProps<{ submitLabel: string; busy: boolean }>();
defineEmits<{ submit: [] }>();
</script>

<template>
  <form class="mt-[30px] grid gap-[18px]" novalidate @submit.prevent="$emit('submit')">
    <slot />
    <AppButton type="submit" size="block" :loading="busy">
      {{ submitLabel }}
    </AppButton>
  </form>
</template>
