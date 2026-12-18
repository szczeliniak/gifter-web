<script setup lang="ts">
import { useI18n } from "../i18n";
import FormField from "./FormField.vue";

// A password being chosen, held to the length the backend requires.
defineProps<{ label: string; error?: string }>();
const password = defineModel<string>({ required: true });
const { t } = useI18n();
</script>

<template>
  <FormField v-slot="{ field }" :label="label" :error="error ?? ''">
    <input
      v-bind="field"
      v-model="password"
      required
      type="password"
      minlength="8"
      autocomplete="new-password"
      :placeholder="t('register.passwordPlaceholder')"
    />
  </FormField>
</template>
