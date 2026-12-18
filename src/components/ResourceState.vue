<script setup lang="ts">
import { useI18n } from "../i18n";
import AppButton from "./AppButton.vue";
import AppSpinner from "./AppSpinner.vue";
import EmptyState from "./EmptyState.vue";

defineProps<{ loading: boolean; failed: boolean }>();
defineEmits<{ retry: [] }>();

const { t } = useI18n();
</script>

<template>
  <div
    v-if="loading"
    class="flex items-center justify-center gap-3 px-[25px] py-[55px] text-md font-semibold"
    role="status"
  >
    <AppSpinner class="size-5 border-t-primary" />
    <span>{{ t("app.loading") }}</span>
  </div>
  <EmptyState v-else-if="failed" :title="t('common.loadError')" role="alert">
    <AppButton @click="$emit('retry')">{{ t("common.retry") }}</AppButton>
  </EmptyState>
  <slot v-else />
</template>
