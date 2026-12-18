<script setup lang="ts">
import { useRoute } from "vue-router";
import { useAsyncResource } from "../composables/useAsyncResource";
import { api } from "../services/api";
import { useI18n } from "../i18n";
import { expectStatus, rejectedTokenStatuses } from "../lib/gifter";
import AuthLayout from "../layouts/AuthLayout.vue";
import AuthHeading from "../components/AuthHeading.vue";
import ResourceState from "../components/ResourceState.vue";
import TextLink from "../components/TextLink.vue";

const { t } = useI18n();
const { token } = useRoute().query;
const {
  data: verified,
  loading,
  failed,
  reload,
} = useAsyncResource(
  async (signal) => {
    // An address without a token cannot be verified, so there is nothing to ask the backend.
    if (typeof token !== "string" || !token) return false;
    const verification = api.verifyEmail(token, signal).then(() => true);
    return expectStatus(verification, rejectedTokenStatuses, false);
  },
  { errorKey: "toast.verifyError" },
);
</script>

<template>
  <AuthLayout>
    <ResourceState :loading="loading" :failed="failed" @retry="reload">
      <AuthHeading
        :title="t(verified ? 'verify.successTitle' : 'verify.invalidTitle')"
        :description="t(verified ? 'verify.successDescription' : 'verify.invalidDescription')"
      />
    </ResourceState>
    <p class="mt-5">
      <TextLink :to="{ name: 'sign-in' }">{{ t("register.backToSignIn") }}</TextLink>
    </p>
  </AuthLayout>
</template>
