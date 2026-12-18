<script setup lang="ts">
import type { Gift } from "../lib/gifter";
import { useI18n } from "../i18n";
import AppCard from "./AppCard.vue";
import BowIcon from "./BowIcon.vue";
import ItemIcon from "./ItemIcon.vue";

defineProps<{ gift: Gift }>();
const { formatDate, t } = useI18n();
</script>

<template>
  <AppCard as="article" class="mb-3 p-[25px] shadow-card">
    <ItemIcon class="mb-[18px] text-[26px]" tone="PEACH">
      <BowIcon />
    </ItemIcon>
    <h3 class="mb-[9px] text-[16px]">{{ gift.name }}</h3>
    <p class="text-sm">{{ gift.description }}</p>
    <div class="mt-[23px] mb-[15px] flex items-center gap-2.5 text-xs">
      {{ t(gift.direction === "GIVEN" ? "history.to" : "history.from") }}
      <strong>{{ gift.otherPersonName || t("history.deletedAccount") }}</strong>
    </div>
    <span class="text-xs text-muted-foreground">{{ formatDate(gift.date) }}</span>
  </AppCard>
</template>
