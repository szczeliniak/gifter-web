<script setup lang="ts">
import { computed } from "vue";
import { type GiftsResponse } from "../lib/gifter";
import { mergeList, usePagedResource } from "../composables/usePagedResource";
import { api } from "../services/api";
import PageHeader from "../components/PageHeader.vue";
import EmptyState from "../components/EmptyState.vue";
import { useI18n } from "../i18n";
import ResourceState from "../components/ResourceState.vue";
import SectionHeading from "../components/SectionHeading.vue";
import GiftCard from "../components/GiftCard.vue";
import AppIcon from "../components/AppIcon.vue";
import LoadMoreButton from "../components/LoadMoreButton.vue";

const { t } = useI18n();
const {
  data,
  loading,
  failed: loadFailed,
  reload,
  loadMore,
  loadingMore,
} = usePagedResource<GiftsResponse>((signal, _source, page) => api.getGifts(signal, page), {
  errorKey: "toast.historyError",
  merge: mergeList("gifts"),
});
const hasMore = computed(() => (data.value?.gifts.length ?? 0) < (data.value?.page.total ?? 0));
const sections = computed(() =>
  (["RECEIVED", "GIVEN"] as const).map((kind) => ({
    kind,
    items: data.value?.gifts.filter((gift) => gift.direction === kind) ?? [],
  })),
);
</script>

<template>
  <PageHeader
    :eyebrow="t('history.eyebrow')"
    :title="t('history.title')"
    :description="t('history.description')"
  />
  <div
    class="mt-5 mb-7 flex items-center gap-[11px] rounded-[9px] border bg-secondary px-[18px] py-[15px] text-xs text-muted-foreground max-md:items-start max-md:p-[13px] max-md:text-2xs max-md:leading-[1.8]"
  >
    <AppIcon name="secret" class="text-[18px]" />
    <span>{{ t("history.privacy") }}</span>
  </div>
  <ResourceState :loading="loading" :failed="loadFailed" @retry="reload">
    <div class="grid grid-cols-2 gap-[25px] max-md:grid-cols-1">
      <section v-for="{ kind, items } in sections" :key="kind">
        <SectionHeading :title="t(`history.${kind}`)" :count="items.length" />
        <GiftCard v-for="item in items" :key="item.id" :gift="item" />
        <EmptyState
          v-if="!items.length"
          :title="t('history.emptyTitle')"
          :description="t('history.emptyDescription')"
        />
      </section>
    </div>
    <LoadMoreButton v-if="hasMore" :loading="loadingMore" @click="loadMore" />
  </ResourceState>
</template>
