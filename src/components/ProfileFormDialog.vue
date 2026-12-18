<script setup lang="ts">
import * as z from "zod/mini";
import { useValidatedForm } from "../composables/useValidatedForm";
import { optionalText, requiredText } from "../lib/validation";
import type { Color, UserProfile, UpdateUserRequest } from "../lib/gifter";
import { useI18n } from "../i18n";
import { tones } from "../lib/tones";
import FormDialog from "./FormDialog.vue";
import FormField from "./FormField.vue";

const props = defineProps<{ profile: UserProfile; busy: boolean }>();
const emit = defineEmits<{ submit: [input: UpdateUserRequest]; close: [] }>();

const { t } = useI18n();
const colors = Object.keys(tones) as Color[];
const { model, error, submitter } = useValidatedForm(
  z.object({
    name: requiredText(100, "validation.fullNameRequired"),
    // Picked from the radio buttons only, so one this app does not know is sent back as it came.
    color: z.custom<Color>(),
    bio: optionalText(200),
  }),
  { name: props.profile.name, color: props.profile.color, bio: props.profile.bio },
);
const name = model("name");
const color = model("color");
const bio = model("bio");
const submit = submitter((input) => emit("submit", input));
</script>

<template>
  <FormDialog
    :title="t('profile.dialogTitle')"
    :description="t('profile.dialogDescription')"
    :cancel-label="t('common.cancel')"
    :submit-label="t('profile.save')"
    :busy="busy"
    @submit="submit"
    @close="emit('close')"
  >
    <FormField v-slot="{ field }" :label="t('register.name')" :error="error('name')">
      <input v-bind="field" v-model="name" required maxlength="100" autocomplete="name" autofocus />
    </FormField>
    <fieldset>
      <legend class="mb-2 text-xs font-semibold">{{ t("profile.color") }}</legend>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="option in colors"
          :key="option"
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold"
          :class="tones[option]"
        >
          <input v-model="color" class="accent-current" type="radio" name="color" :value="option" />
          {{ t(`profile.colors.${option}`) }}
        </label>
      </div>
    </fieldset>
    <FormField v-slot="{ field }" :label="t('profile.bio')" :error="error('bio')">
      <textarea v-bind="field" v-model="bio" rows="3" maxlength="200" />
    </FormField>
  </FormDialog>
</template>
