<script setup lang="ts">
import ActionRow from "./ActionRow.vue";
import AppButton from "./AppButton.vue";
import BaseDialog from "./BaseDialog.vue";

defineProps<{
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  busy: boolean;
  /** Styles the confirm button as destructive. */
  danger?: boolean;
}>();
defineEmits<{ confirm: []; close: [] }>();
</script>

<template>
  <BaseDialog :title="title" :description="description" :busy="busy" @close="$emit('close')">
    <ActionRow>
      <AppButton variant="secondary" :disabled="busy" @click="$emit('close')">
        {{ cancelLabel }}
      </AppButton>
      <AppButton
        data-testid="confirm"
        :variant="danger ? 'danger' : 'primary'"
        :loading="busy"
        @click="$emit('confirm')"
      >
        {{ confirmLabel }}
      </AppButton>
    </ActionRow>
  </BaseDialog>
</template>
