<script setup lang="ts">
import { useI18n } from "../i18n";
import AppButton from "./AppButton.vue";

defineProps<{ loading: boolean }>();

const { t } = useI18n();
</script>

<template>
  <div class="mt-[18px] flex justify-center">
    <AppButton variant="secondary" :loading="loading" :disabled="loading">
      {{ t("common.loadMore") }}
    </AppButton>
  </div>
</template>
