<script setup lang="ts">
import AppButton from "./AppButton.vue";

// Form of a guest page. The fields go in the default slot. Their values are checked by the page, so
// the validation of the browser is off.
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
