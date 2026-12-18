<script setup lang="ts">
import { shallowRef } from "vue";
import * as z from "zod/mini";
import { useMutation } from "../composables/useMutation";
import { useValidatedForm } from "../composables/useValidatedForm";
import { api } from "../services/api";
import { useI18n } from "../i18n";
import { expectStatus, type RegisterInput } from "../lib/gifter";
import { email, newPassword, requiredText } from "../lib/validation";
import AuthLayout from "../layouts/AuthLayout.vue";
import AuthHeading from "../components/AuthHeading.vue";
import AuthForm from "../components/AuthForm.vue";
import FormField from "../components/FormField.vue";
import NewPasswordField from "../components/NewPasswordField.vue";
import TextLink from "../components/TextLink.vue";

const { t } = useI18n();
const { busy, mutate } = useMutation();
const { model, error, reject, submitter } = useValidatedForm(
  z.object({
    name: requiredText(100, "validation.fullNameRequired"),
    email: email(),
    password: newPassword(),
  }),
  { name: "", email: "", password: "" },
);
const name = model("name");
const emailAddress = model("email");
const password = model("password");
/** Set once the account is created, which switches the page to "check your mail". */
const registeredEmail = shallowRef<string | null>(null);

/** A taken address is an expected answer with its own message. Returns whether it was free. */
function register(input: RegisterInput) {
  const created = api.register(input).then(() => true);
  return expectStatus(created, [409], false);
}

const submit = submitter((input) =>
  mutate({
    request: () => register(input),
    errorKey: "toast.registerError",
    onSuccess: (created) => {
      if (created) registeredEmail.value = input.email;
      else reject("email", "validation.emailTaken");
    },
  }),
);
</script>

<template>
  <AuthLayout>
    <template v-if="registeredEmail">
      <AuthHeading
        :title="t('register.checkMailTitle')"
        :description="t('register.checkMailDescription', { email: registeredEmail })"
      />
      <TextLink :to="{ name: 'sign-in' }">{{ t("register.backToSignIn") }}</TextLink>
    </template>
    <template v-else>
      <AuthHeading :title="t('register.title')" :description="t('register.description')" />
      <AuthForm :submit-label="t('register.submit')" :busy="busy" @submit="submit">
        <FormField v-slot="{ field }" :label="t('register.name')" :error="error('name')">
          <input v-bind="field" v-model="name" required maxlength="100" autocomplete="name" />
        </FormField>
        <FormField v-slot="{ field }" :label="t('account.email')" :error="error('email')">
          <input v-bind="field" v-model="emailAddress" required type="email" autocomplete="email" />
        </FormField>
        <NewPasswordField
          v-model="password"
          :label="t('account.password')"
          :error="error('password')"
        />
      </AuthForm>
      <p class="mt-5 text-center text-xs">
        <TextLink :to="{ name: 'sign-in' }">{{ t("register.haveAccount") }}</TextLink>
      </p>
    </template>
  </AuthLayout>
</template>
