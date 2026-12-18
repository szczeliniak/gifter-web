<script setup lang="ts">
import * as z from "zod/mini";
import { useValidatedForm } from "../composables/useValidatedForm";
import { email } from "../lib/validation";
import { useI18n } from "../i18n";
import FormDialog from "./FormDialog.vue";
import FormField from "./FormField.vue";

defineProps<{ busy: boolean }>();
const emit = defineEmits<{ submit: [email: string]; close: [] }>();

const { t } = useI18n();
const { model, error, submitter } = useValidatedForm(z.object({ email: email() }), { email: "" });
const address = model("email");
const submit = submitter((values) => emit("submit", values.email));
</script>

<template>
  <FormDialog
    :title="t('friends.dialogTitle')"
    :description="t('friends.dialogDescription')"
    :cancel-label="t('common.cancel')"
    :submit-label="t('friends.send')"
    :busy="busy"
    @submit="submit"
    @close="emit('close')"
  >
    <FormField v-slot="{ field }" :label="t('account.email')" :error="error('email')">
      <input
        v-bind="field"
        v-model="address"
        type="email"
        autocomplete="email"
        autofocus
        :placeholder="t('friends.emailPlaceholder')"
        required
      />
    </FormField>
  </FormDialog>
</template>
