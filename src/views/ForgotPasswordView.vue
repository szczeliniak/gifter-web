<script setup lang="ts">
import { shallowRef } from "vue";
import * as z from "zod/mini";
import { useMutation } from "../composables/useMutation";
import { useValidatedForm } from "../composables/useValidatedForm";
import { api } from "../services/api";
import { useI18n } from "../i18n";
import { email } from "../lib/validation";
import AuthLayout from "../layouts/AuthLayout.vue";
import AuthHeading from "../components/AuthHeading.vue";
import AuthForm from "../components/AuthForm.vue";
import FormField from "../components/FormField.vue";
import TextLink from "../components/TextLink.vue";

const { t } = useI18n();
const { busy, mutate } = useMutation();
const { model, error, submitter } = useValidatedForm(z.object({ email: email() }), { email: "" });
const emailAddress = model("email");
/** Set once the request is accepted, which switches the page to "check your mail". */
const sentTo = shallowRef<string | null>(null);

const submit = submitter(({ email: address }) =>
  mutate({
    request: () => api.requestPasswordReset(address),
    errorKey: "toast.forgotPasswordError",
    onSuccess: () => {
      sentTo.value = address;
    },
  }),
);
</script>

<template>
  <AuthLayout>
    <template v-if="sentTo">
      <!-- Says nothing about whether the address has an account. -->
      <AuthHeading
        :title="t('forgot.checkMailTitle')"
        :description="t('forgot.checkMailDescription', { email: sentTo })"
      />
    </template>
    <template v-else>
      <AuthHeading :title="t('forgot.title')" :description="t('forgot.description')" />
      <AuthForm :submit-label="t('forgot.submit')" :busy="busy" @submit="submit">
        <FormField v-slot="{ field }" :label="t('account.email')" :error="error('email')">
          <input v-bind="field" v-model="emailAddress" required type="email" autocomplete="email" />
        </FormField>
      </AuthForm>
    </template>
    <p class="mt-5 text-center text-xs">
      <TextLink :to="{ name: 'sign-in' }">{{ t("register.backToSignIn") }}</TextLink>
    </p>
  </AuthLayout>
</template>
