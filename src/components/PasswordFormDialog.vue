<script setup lang="ts">
import { watch } from "vue";
import * as z from "zod/mini";
import { useValidatedForm } from "../composables/useValidatedForm";
import { newPassword, required } from "../lib/validation";
import { useI18n } from "../i18n";
import FormDialog from "./FormDialog.vue";
import FormField from "./FormField.vue";
import NewPasswordField from "./NewPasswordField.vue";

const props = defineProps<{
  busy: boolean;
  wrongPassword: boolean;
}>();
const emit = defineEmits<{
  submit: [currentPassword: string, newPassword: string];
  close: [];
}>();

const { t } = useI18n();
const { model, error, reject, submitter } = useValidatedForm(
  z.object({ current: required(), chosen: newPassword() }),
  { current: "", chosen: "" },
);
const current = model("current");
const chosen = model("chosen");
// An error of the field like any other, so it goes away once the password is changed.
watch(
  () => props.wrongPassword,
  (wrong) => {
    if (wrong) reject("current", "validation.wrongPassword");
  },
);
const submit = submitter((values) => emit("submit", values.current, values.chosen));
</script>

<template>
  <FormDialog
    :title="t('password.title')"
    :description="t('password.description')"
    :cancel-label="t('common.cancel')"
    :submit-label="t('reset.submit')"
    :busy="busy"
    @submit="submit"
    @close="emit('close')"
  >
    <FormField v-slot="{ field }" :label="t('password.current')" :error="error('current')">
      <input
        v-bind="field"
        v-model="current"
        required
        type="password"
        autocomplete="current-password"
        autofocus
      />
    </FormField>
    <NewPasswordField v-model="chosen" :label="t('reset.newPassword')" :error="error('chosen')" />
  </FormDialog>
</template>
