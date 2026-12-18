<script setup lang="ts">
import { computed, useId } from "vue";

const props = defineProps<{
  label: string;
  error?: string;
}>();
const errorId = useId();
const field = computed(() =>
  props.error ? { "aria-invalid": true, "aria-describedby": errorId } : {},
);
</script>

<template>
  <div class="grid gap-2">
    <label
      class="grid gap-2 text-xs font-semibold *:w-full *:rounded-lg *:border *:border-input *:bg-background *:px-3 *:py-[11px] *:text-md [&>textarea]:min-h-[105px] [&>textarea]:resize-y"
    >
      {{ label }}
      <slot :field="field" />
    </label>
    <p v-if="error" :id="errorId" class="text-xs text-destructive" role="alert">{{ error }}</p>
  </div>
</template>
