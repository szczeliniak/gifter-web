<script setup lang="ts">
import { computed, shallowRef } from "vue";
import { useRoute } from "vue-router";
import * as z from "zod/mini";
import { useMutation } from "../composables/useMutation";
import { useValidatedForm } from "../composables/useValidatedForm";
import { useSession } from "../composables/useSession";
import { api } from "../services/api";
import { useI18n } from "../i18n";
import { expectStatus, rejectedTokenStatuses } from "../lib/gifter";
import { newPassword } from "../lib/validation";
import AuthLayout from "../layouts/AuthLayout.vue";
import AuthHeading from "../components/AuthHeading.vue";
import AuthForm from "../components/AuthForm.vue";
import NewPasswordField from "../components/NewPasswordField.vue";
import TextLink from "../components/TextLink.vue";

const { t } = useI18n();
const { signOut } = useSession();
const { busy, mutate } = useMutation();
const { token } = useRoute().query;
const { model, error, submitter } = useValidatedForm(z.object({ password: newPassword() }), {
  password: "",
});
const password = model("password");
const outcome = shallowRef<"changed" | "invalid" | null>(
  typeof token === "string" && token ? null : "invalid",
);
const texts = computed(() => {
  if (outcome.value === "changed") {
    return { title: "reset.successTitle", description: "reset.successDescription" } as const;
  }
  if (outcome.value === "invalid") {
    return { title: "verify.invalidTitle", description: "reset.invalidDescription" } as const;
  }
  return { title: "reset.title", description: "reset.description" } as const;
});

function reset(resetToken: string, chosen: string) {
  const changed = api.resetPassword(resetToken, chosen).then(() => "changed" as const);
  return expectStatus(changed, rejectedTokenStatuses, "invalid" as const);
}

const submit = submitter(({ password: chosen }) => {
  if (typeof token !== "string") return;
  return mutate({
    request: () => reset(token, chosen),
    errorKey: "toast.resetPasswordError",
    onSuccess: (result) => {
      outcome.value = result;
      // The backend no longer accepts the tokens issued before, so a running session is over.
      if (result === "changed") signOut();
    },
  });
});
</script>

<template>
  <AuthLayout>
    <AuthHeading :title="t(texts.title)" :description="t(texts.description)" />
    <AuthForm v-if="!outcome" :submit-label="t('reset.submit')" :busy="busy" @submit="submit">
      <NewPasswordField
        v-model="password"
        :label="t('reset.newPassword')"
        :error="error('password')"
      />
    </AuthForm>
    <p v-if="outcome === 'invalid'" class="mt-5 text-center text-xs">
      <TextLink :to="{ name: 'forgot-password' }">{{ t("reset.requestAgain") }}</TextLink>
    </p>
    <p class="mt-5 text-center text-xs">
      <TextLink :to="{ name: 'sign-in' }">{{ t("register.backToSignIn") }}</TextLink>
    </p>
  </AuthLayout>
</template>
