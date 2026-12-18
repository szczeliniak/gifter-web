<script setup lang="ts">
import type { Reservation, ReservationCapability } from "../lib/gifter";
import { useI18n } from "../i18n";
import ActionRow from "./ActionRow.vue";
import AppButton from "./AppButton.vue";
import AppCard from "./AppCard.vue";
import AppPill from "./AppPill.vue";
import UserAvatar from "./UserAvatar.vue";

const props = defineProps<{ reservation: Reservation; busy: boolean }>();
defineEmits<{ cancel: []; changeDate: []; confirm: [] }>();
const { formatDate, t } = useI18n();

const can = (capability: ReservationCapability) =>
  props.reservation.capabilities.includes(capability);
</script>

<template>
  <AppCard as="article" class="grid gap-3.5 p-[25px] max-md:p-5">
    <div class="flex items-center gap-2.5 text-xs">
      <UserAvatar
        :name="reservation.recipient.name"
        :color="reservation.recipient.color"
        size="small"
      />
      <span>
        {{ t("reservations.for") }}
        <strong>{{ reservation.recipient.name }}</strong>
      </span>
      <AppPill>{{ t(`reservations.status.${reservation.status}`) }}</AppPill>
    </div>
    <h2>{{ reservation.name }}</h2>
    <p class="text-sm">{{ reservation.description }}</p>
    <div>
      {{ t("reservations.handover") }}
      <strong>{{ formatDate(reservation.date) }}</strong>
    </div>
    <ActionRow v-if="reservation.capabilities.length" start>
      <AppButton
        v-if="can('CAN_CANCEL')"
        variant="secondary"
        :disabled="busy"
        @click="$emit('cancel')"
      >
        {{ t("reservations.cancel") }}
      </AppButton>
      <AppButton
        v-if="can('CAN_CHANGE_DATE')"
        variant="secondary"
        :disabled="busy"
        @click="$emit('changeDate')"
      >
        {{ t("reservations.changeDate") }}
      </AppButton>
      <AppButton v-if="can('CAN_CONFIRM')" :disabled="busy" @click="$emit('confirm')">
        {{ t("reservations.confirm") }}
      </AppButton>
    </ActionRow>
  </AppCard>
</template>
