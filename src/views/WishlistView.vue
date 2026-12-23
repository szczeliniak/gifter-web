<script setup lang="ts">
import { useI18n } from "../i18n";
import { useWishlistPage } from "../composables/useWishlistPage";
import PageHeader from "../components/PageHeader.vue";
import EmptyState from "../components/EmptyState.vue";
import ConfirmDialog from "../components/ConfirmDialog.vue";
import HandoverDateDialog from "../components/HandoverDateDialog.vue";
import WishlistItemFormDialog from "../components/WishlistItemFormDialog.vue";
import ResourceState from "../components/ResourceState.vue";
import AppButton from "../components/AppButton.vue";
import WishlistItemCard from "../components/WishlistItemCard.vue";
import OwnerProfile from "../components/OwnerProfile.vue";
import LoadMoreButton from "../components/LoadMoreButton.vue";

const { t } = useI18n();
const {
  owner,
  items,
  capabilities,
  own,
  hasMore,
  loadMore,
  loadingMore,
  loading,
  failed: loadFailed,
  reload,
  modal,
  busy: saving,
  saveItem,
  reserveItem,
  deleteItem,
} = useWishlistPage();
</script>

<template>
  <PageHeader
    :eyebrow="t(own ? 'wishlist.eyebrowOwn' : 'wishlist.eyebrowFriend')"
    :title="
      own
        ? t('wishlist.titleOwn')
        : t('wishlist.titleFriend', { name: owner?.name ?? t('common.friend') })
    "
    :description="t(own ? 'wishlist.descriptionOwn' : 'wishlist.descriptionFriend')"
  >
    <template #actions>
      <AppButton v-if="capabilities.includes('CAN_ADD_WISH')" @click="modal = { type: 'WISH' }">
        {{ t("wishlist.add") }}
      </AppButton>
      <AppButton
        v-if="capabilities.includes('CAN_SUGGEST')"
        variant="secondary"
        @click="modal = { type: 'SUGGESTION' }"
      >
        {{ t("wishlist.suggest") }}
      </AppButton>
    </template>
  </PageHeader>
  <ResourceState :loading="loading" :failed="loadFailed" @retry="reload">
    <OwnerProfile v-if="owner" :owner="owner" />
    <h2 class="sr-only">{{ t("wishlist.items") }}</h2>
    <div class="grid gap-[14px]">
      <WishlistItemCard
        v-for="item in items"
        :key="item.id"
        :item="item"
        :busy="saving"
        @reserve="modal = { type: 'reserve', item }"
        @edit="modal = { type: item.kind, item }"
        @remove="modal = { type: 'delete', item }"
      />
    </div>
    <LoadMoreButton v-if="hasMore" :loading="loadingMore" @click="loadMore" />
    <EmptyState
      v-if="!items.length"
      :title="t(own ? 'wishlist.emptyOwnTitle' : 'wishlist.emptyFriendTitle')"
      :description="t(own ? 'wishlist.emptyOwnDescription' : 'wishlist.emptyFriendDescription')"
    />
  </ResourceState>

  <WishlistItemFormDialog
    v-if="modal?.type === 'WISH' || modal?.type === 'SUGGESTION'"
    :kind="modal.type"
    :item="modal.item"
    :busy="saving"
    @submit="saveItem"
    @close="modal = null"
  />
  <HandoverDateDialog
    v-else-if="modal?.type === 'reserve'"
    :title="t('wishlist.reserveTitle')"
    :description="t('wishlist.reserveDescription', { name: modal.item.name })"
    :cancel-label="t('common.cancel')"
    :submit-label="t('wishlist.reserve')"
    :busy="saving"
    @submit="reserveItem"
    @close="modal = null"
  />
  <ConfirmDialog
    v-else-if="modal?.type === 'delete'"
    :title="t('wishlist.deleteTitle')"
    :description="t('wishlist.deleteDescription')"
    :cancel-label="t('wishlist.keep')"
    :confirm-label="t('wishlist.deleteGift')"
    :busy="saving"
    danger
    @confirm="deleteItem"
    @close="modal = null"
  />
</template>
