<script setup lang="ts">
import { useProfilePage } from "../composables/useProfilePage";
import { useI18n } from "../i18n";
import AppButton from "../components/AppButton.vue";
import DeleteAccountDialog from "../components/DeleteAccountDialog.vue";
import PageHeader from "../components/PageHeader.vue";
import ProfileCard from "../components/ProfileCard.vue";
import PasswordFormDialog from "../components/PasswordFormDialog.vue";
import ProfileFormDialog from "../components/ProfileFormDialog.vue";
import ResourceState from "../components/ResourceState.vue";

const { t } = useI18n();
const {
  profile,
  loading,
  failed: loadFailed,
  reload,
  modal,
  saving,
  ending,
  wrongPassword,
  save,
  openWithPassword,
  changePassword,
  deleteAccount,
} = useProfilePage();
</script>

<template>
  <PageHeader
    :eyebrow="t('profile.eyebrow')"
    :title="t('profile.title')"
    :description="t('profile.description')"
  >
    <template #actions>
      <div v-if="profile" class="flex flex-wrap gap-2">
        <AppButton @click="modal = 'edit'">{{ t("profile.edit") }}</AppButton>
        <AppButton variant="secondary" @click="openWithPassword('password')">
          {{ t("password.title") }}
        </AppButton>
      </div>
    </template>
  </PageHeader>
  <ResourceState :loading="loading" :failed="loadFailed" @retry="reload">
    <ProfileCard
      v-if="profile"
      :name="profile.name"
      :color="profile.color"
      :bio="profile.bio || t('profile.noBio')"
    />
    <!-- Apart from the actions above, so it is not pressed by mistake. -->
    <AppButton
      v-if="profile"
      variant="danger-outline"
      size="small"
      class="mt-[33px]"
      @click="openWithPassword('delete')"
    >
      {{ t("delete.title") }}
    </AppButton>
  </ResourceState>
  <ProfileFormDialog
    v-if="modal === 'edit' && profile"
    :profile="profile"
    :busy="saving"
    @submit="save"
    @close="modal = null"
  />
  <PasswordFormDialog
    v-if="modal === 'password'"
    :busy="ending"
    :wrong-password="wrongPassword"
    @submit="changePassword"
    @close="modal = null"
  />
  <DeleteAccountDialog
    v-if="modal === 'delete'"
    :busy="ending"
    :wrong-password="wrongPassword"
    @submit="deleteAccount"
    @close="modal = null"
  />
</template>
