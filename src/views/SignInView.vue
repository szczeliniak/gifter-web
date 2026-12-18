<script setup lang="ts">
import { shallowRef } from "vue";
import * as z from "zod/mini";
import { useMutation } from "../composables/useMutation";
import { useValidatedForm } from "../composables/useValidatedForm";
import { useSession } from "../composables/useSession";
import { showError } from "../lib/toast";
import { expectStatus } from "../lib/gifter";
import { api } from "../services/api";
import { useI18n } from "../i18n";
import { email, required } from "../lib/validation";
import AuthLayout from "../layouts/AuthLayout.vue";
import AuthHeading from "../components/AuthHeading.vue";
import AuthForm from "../components/AuthForm.vue";
import TextLink from "../components/TextLink.vue";
import FormField from "../components/FormField.vue";
import AppButton from "../components/AppButton.vue";

const { t } = useI18n();
const { startSession } = useSession();
const { busy, mutate } = useMutation();
const { model, error, submitter } = useValidatedForm(
  z.object({ email: email(), password: required() }),
  { email: "", password: "" },
);
const emailAddress = model("email");
const password = model("password");

/** Address of an account that cannot sign in before it is verified. */
const unverified = shallowRef<string | null>(null);
const { busy: resending, mutate: send } = useMutation();

/** An unverified account is an expected answer with its own message, so it yields no session. */
function login(address: string, secret: string) {
  return expectStatus(api.login(address, secret), [403], null);
}

const submit = submitter(({ email: address, password: secret }) => {
  unverified.value = null;
  return mutate({
    request: () => login(address, secret),
    errorKey: "toast.signInError",
    // App leaves the sign-in page once the session starts.
    onSuccess: (session) => {
      if (!session) unverified.value = address;
      else if (!startSession(session.token, session.user)) showError(t("toast.storageError"));
    },
  });
});

function resend(address: string) {
  return send({
    request: () => api.resendVerification(address),
    errorKey: "toast.resendError",
    successKey: "toast.verificationSent",
  });
}
</script>

<template>
  <AuthLayout>
    <AuthHeading :title="t('account.welcome')" :description="t('account.description')" />
    <AuthForm
      :submit-label="busy ? t('account.signingIn') : t('account.signIn')"
      :busy="busy"
      @submit="submit"
    >
      <FormField v-slot="{ field }" :label="t('account.email')" :error="error('email')">
        <input
          v-bind="field"
          v-model="emailAddress"
          required
          type="email"
          autocomplete="username"
        />
      </FormField>
      <FormField v-slot="{ field }" :label="t('account.password')" :error="error('password')">
        <input
          v-bind="field"
          v-model="password"
          required
          type="password"
          autocomplete="current-password"
        />
      </FormField>
    </AuthForm>
    <div v-if="unverified" class="mt-5 grid gap-3">
      <p class="text-sm" role="alert">
        {{ t("account.unverified", { email: unverified }) }}
      </p>
      <AppButton variant="secondary" size="block" :loading="resending" @click="resend(unverified)">
        {{ t("account.resend") }}
      </AppButton>
    </div>
    <p class="mt-5 text-center text-xs">
      <TextLink :to="{ name: 'forgot-password' }">{{ t("account.forgotPassword") }}</TextLink>
    </p>
    <p class="mt-3 text-center text-xs">
      <TextLink :to="{ name: 'register' }">{{ t("account.register") }}</TextLink>
    </p>
  </AuthLayout>
</template>
