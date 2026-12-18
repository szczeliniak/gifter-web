<script setup lang="ts">
import { watch } from "vue";
import * as z from "zod/mini";
import { useValidatedForm } from "../composables/useValidatedForm";
import { required } from "../lib/validation";
import { useI18n } from "../i18n";
import FormDialog from "./FormDialog.vue";
import FormField from "./FormField.vue";

const props = defineProps<{
  busy: boolean;
  wrongPassword: boolean;
}>();
const emit = defineEmits<{ submit: [password: string]; close: [] }>();

const { t } = useI18n();
const { model, error, reject, submitter } = useValidatedForm(z.object({ password: required() }), {
  password: "",
});
const password = model("password");
// An error of the field like any other, so it goes away once the password is changed.
watch(
  () => props.wrongPassword,
  (wrong) => {
    if (wrong) reject("password", "validation.wrongPassword");
  },
);
const submit = submitter((values) => emit("submit", values.password));
</script>

<template>
  <FormDialog
    :title="t('delete.title')"
    :description="t('delete.description')"
    :cancel-label="t('common.cancel')"
    :submit-label="t('delete.submit')"
    :busy="busy"
    danger
    @submit="submit"
    @close="emit('close')"
  >
    <FormField v-slot="{ field }" :label="t('account.password')" :error="error('password')">
      <input
        v-bind="field"
        v-model="password"
        required
        type="password"
        autocomplete="current-password"
        autofocus
      />
    </FormField>
  </FormDialog>
</template>
