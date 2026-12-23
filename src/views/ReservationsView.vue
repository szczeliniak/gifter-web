<script setup lang="ts">
import { useI18n } from "../i18n";
import { useReservationsPage } from "../composables/useReservationsPage";
import PageHeader from "../components/PageHeader.vue";
import ReservationCard from "../components/ReservationCard.vue";
import ReservationFilters from "../components/ReservationFilters.vue";
import EmptyState from "../components/EmptyState.vue";
import ConfirmDialog from "../components/ConfirmDialog.vue";
import HandoverDateDialog from "../components/HandoverDateDialog.vue";
import ResourceState from "../components/ResourceState.vue";
import AppButton from "../components/AppButton.vue";
import LoadMoreButton from "../components/LoadMoreButton.vue";

const { t } = useI18n();
const {
  statusFilter,
  items,
  hasMore,
  loadMore,
  loadingMore,
  loading,
  failed: loadFailed,
  reload,
  modal,
  busy: saving,
  confirmation,
  saveDate,
  submitAction,
} = useReservationsPage();
</script>

<template>
  <PageHeader
    :eyebrow="t('reservations.eyebrow')"
    :title="t('reservations.title')"
    :description="t('reservations.description')"
  />
  <ReservationFilters v-model="statusFilter" />
  <ResourceState :loading="loading" :failed="loadFailed" @retry="reload">
    <div class="grid grid-cols-2 gap-[18px] max-lg:grid-cols-1">
      <ReservationCard
        v-for="item in items"
        :key="item.id"
        :reservation="item"
        :busy="saving"
        @cancel="modal = { type: 'cancel', item }"
        @change-date="modal = { type: 'date', item }"
        @confirm="modal = { type: 'confirm', item }"
      />
    </div>
    <LoadMoreButton v-if="hasMore" :loading="loadingMore" @click="loadMore" />
    <EmptyState
      v-if="!items.length"
      :title="t('reservations.emptyTitle')"
      :description="t('reservations.emptyDescription')"
    >
      <AppButton :to="{ name: 'friends' }">{{ t("reservations.findGift") }}</AppButton>
    </EmptyState>
  </ResourceState>
  <HandoverDateDialog
    v-if="modal?.type === 'date'"
    :title="t('reservations.dateTitle')"
    :description="t('reservations.dateDescription')"
    :cancel-label="t('reservations.keepDate')"
    :submit-label="t('reservations.saveDate')"
    :initial-date="modal.item.date"
    :busy="saving"
    @submit="saveDate"
    @close="modal = null"
  />
  <ConfirmDialog
    v-else-if="confirmation"
    :title="t(confirmation.title)"
    :description="t(confirmation.description)"
    :cancel-label="t('common.back')"
    :confirm-label="t(confirmation.confirmLabel)"
    :busy="saving"
    :danger="confirmation.danger"
    @confirm="submitAction"
    @close="modal = null"
  />
</template>
