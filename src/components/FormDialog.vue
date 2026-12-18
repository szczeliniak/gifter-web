<script setup lang="ts">
import ActionRow from "./ActionRow.vue";
import AppButton from "./AppButton.vue";
import BaseDialog from "./BaseDialog.vue";

// Rendered only while open, like BaseDialog. The fields go in the default slot. Their values are
// checked by the dialog that uses it, so the validation of the browser is off.
defineProps<{
  title: string;
  description: string;
  cancelLabel: string;
  submitLabel: string;
  busy: boolean;
  /** Styles the submit button as destructive. */
  danger?: boolean;
}>();
defineEmits<{ submit: []; close: [] }>();
</script>

<template>
  <BaseDialog :title="title" :description="description" :busy="busy" @close="$emit('close')">
    <form class="mt-[9px] grid gap-[15px]" novalidate @submit.prevent="$emit('submit')">
      <slot />
      <ActionRow>
        <AppButton variant="secondary" :disabled="busy" @click="$emit('close')">
          {{ cancelLabel }}
        </AppButton>
        <AppButton type="submit" :variant="danger ? 'danger' : 'primary'" :loading="busy">
          {{ submitLabel }}
        </AppButton>
      </ActionRow>
    </form>
  </BaseDialog>
</template>
