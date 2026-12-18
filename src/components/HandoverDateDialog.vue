<script setup lang="ts">
import * as z from "zod/mini";
import { maxDate } from "../lib/gifter";
import { handoverDate } from "../lib/validation";
import { useValidatedForm } from "../composables/useValidatedForm";
import { useToday } from "../composables/useToday";
import { useI18n } from "../i18n";
import FormDialog from "./FormDialog.vue";
import FormField from "./FormField.vue";

const props = defineProps<{
  title: string;
  description: string;
  cancelLabel: string;
  submitLabel: string;
  initialDate?: string;
  busy: boolean;
}>();
const emit = defineEmits<{ submit: [date: string]; close: [] }>();

const { t } = useI18n();
const today = useToday();
const { model, error, submitter } = useValidatedForm(
  z.object({ date: handoverDate(() => today.value) }),
  // A date that has passed cannot be saved again, so the field starts at today instead.
  {
    date: props.initialDate && props.initialDate > today.value ? props.initialDate : today.value,
  },
);
const date = model("date");
const submit = submitter((values) => emit("submit", values.date));
</script>

<template>
  <FormDialog
    :title="title"
    :description="description"
    :cancel-label="cancelLabel"
    :submit-label="submitLabel"
    :busy="busy"
    @submit="submit"
    @close="$emit('close')"
  >
    <FormField v-slot="{ field }" :label="t('common.handoverDate')" :error="error('date')">
      <input
        v-bind="field"
        v-model="date"
        type="date"
        :min="today"
        :max="maxDate(today)"
        required
      />
    </FormField>
  </FormDialog>
</template>
