<script setup lang="ts">
import PageHeader from "../components/PageHeader.vue";
import EmptyState from "../components/EmptyState.vue";
import AddFriendDialog from "../components/AddFriendDialog.vue";
import { useFriendsPage } from "../composables/useFriendsPage";
import { useI18n } from "../i18n";
import ResourceState from "../components/ResourceState.vue";
import SectionHeading from "../components/SectionHeading.vue";
import FriendRow from "../components/FriendRow.vue";
import RequestRow from "../components/RequestRow.vue";
import AppButton from "../components/AppButton.vue";
import AppPill from "../components/AppPill.vue";
import AppIcon from "../components/AppIcon.vue";
import IconButton from "../components/IconButton.vue";
import ConfirmDialog from "../components/ConfirmDialog.vue";
import LoadMoreButton from "../components/LoadMoreButton.vue";

const { t } = useI18n();
const {
  friends,
  friendsTotal,
  incoming,
  incomingTotal,
  outgoing,
  capabilities,
  hasMoreFriends,
  hasMoreIncoming,
  loadMore,
  loadingMore,
  loading,
  failed: loadFailed,
  reload,
  modal,
  removing,
  saving,
  updating,
  isSaving,
  sendRequest,
  removeFriend,
  respondToRequest,
  cancelRequest,
  resendRequest,
} = useFriendsPage();
</script>

<template>
  <PageHeader
    :eyebrow="t('friends.eyebrow')"
    :title="t('friends.title')"
    :description="t('friends.description')"
  >
    <template #actions>
      <AppButton v-if="capabilities.includes('CAN_INVITE')" @click="modal = 'invite'">
        {{ t("friends.add") }}
      </AppButton>
    </template>
  </PageHeader>
  <ResourceState :loading="loading" :failed="loadFailed" @retry="reload">
    <SectionHeading :title="t('friends.yourFriends')" :count="friendsTotal" />
    <div class="grid grid-cols-2 gap-[17px] max-md:grid-cols-1">
      <FriendRow v-for="person in friends" :key="person.id" :friend="person">
        <template v-if="person.capabilities.includes('CAN_REMOVE')" #actions>
          <IconButton
            :aria-label="t('friends.remove', { name: person.name })"
            :title="t('friends.remove', { name: person.name })"
            @click="modal = person"
          >
            <AppIcon name="close" />
          </IconButton>
        </template>
      </FriendRow>
    </div>
    <LoadMoreButton v-if="hasMoreFriends" :loading="loadingMore" @click="loadMore" />
    <EmptyState
      v-if="!friends.length"
      :title="t('friends.emptyTitle')"
      :description="t('friends.emptyDescription')"
    />
    <section class="mt-[33px]">
      <SectionHeading :title="t('friends.requests')" :count="incomingTotal" />
      <RequestRow
        v-for="request in incoming"
        :key="request.id"
        :name="request.user.name"
        :color="request.user.color"
        :detail="request.user.bio"
      >
        <AppButton
          v-if="request.capabilities.includes('CAN_ACCEPT')"
          size="small"
          class="max-md:flex-1"
          :disabled="updating"
          :loading="isSaving(request.id, 'accept')"
          @click="respondToRequest(request, true)"
        >
          {{ t("friends.accept") }}
        </AppButton>
        <AppButton
          v-if="request.capabilities.includes('CAN_DECLINE')"
          variant="secondary"
          size="small"
          class="max-md:flex-1"
          :disabled="updating"
          :loading="isSaving(request.id, 'decline')"
          @click="respondToRequest(request, false)"
        >
          {{ t("friends.decline") }}
        </AppButton>
      </RequestRow>
      <LoadMoreButton v-if="hasMoreIncoming" :loading="loadingMore" @click="loadMore" />
      <EmptyState v-if="!incoming.length" compact :title="t('friends.allCaughtUp')" />
      <SectionHeading class="mt-[27px]" :title="t('friends.sent')" :count="outgoing.length" />
      <RequestRow v-for="request in outgoing" :key="request.id" :name="request.email">
        <AppPill>{{ t("friends.pending") }}</AppPill>
        <AppButton
          variant="secondary"
          size="small"
          class="max-md:flex-1"
          :disabled="updating"
          :loading="isSaving(request.id, 'resend')"
          @click="resendRequest(request)"
        >
          {{ t("friends.resend") }}
        </AppButton>
        <AppButton
          v-if="request.capabilities.includes('CAN_CANCEL')"
          variant="secondary"
          size="small"
          class="max-md:flex-1"
          :disabled="updating"
          :loading="isSaving(request.id, 'cancel')"
          @click="cancelRequest(request)"
        >
          {{ t("friends.cancelRequest") }}
        </AppButton>
      </RequestRow>
    </section>
  </ResourceState>
  <AddFriendDialog
    v-if="modal === 'invite'"
    :busy="saving"
    @submit="sendRequest"
    @close="modal = null"
  />
  <ConfirmDialog
    v-if="removing"
    :title="t('friends.removeTitle', { name: removing.name })"
    :description="t('friends.removeDescription')"
    :cancel-label="t('common.cancel')"
    :confirm-label="t('friends.removeConfirm')"
    :busy="saving"
    danger
    @confirm="removeFriend"
    @close="modal = null"
  />
</template>
