<script setup lang="ts">
import { computed } from "vue";
import { type DashboardResponse } from "../lib/gifter";
import { useAsyncResource } from "../composables/useAsyncResource";
import { api } from "../services/api";
import { useSession } from "../composables/useSession";
import PageHeader from "../components/PageHeader.vue";
import EmptyState from "../components/EmptyState.vue";
import { useI18n } from "../i18n";
import ResourceState from "../components/ResourceState.vue";
import SectionHeading from "../components/SectionHeading.vue";
import StatCard from "../components/StatCard.vue";
import AppButton from "../components/AppButton.vue";
import FriendCard from "../components/FriendCard.vue";
import TextLink from "../components/TextLink.vue";
import WelcomeBanner from "../components/WelcomeBanner.vue";

const { currentUser } = useSession();
const { t, plural } = useI18n();
const {
  data: dashboard,
  loading,
  failed: loadFailed,
  reload,
} = useAsyncResource<DashboardResponse>((signal) => api.getDashboard(signal), {
  errorKey: "toast.dashboardError",
});
const firstName = computed(() => currentUser.value?.name.split(" ")[0] ?? "");
const people = computed(() => dashboard.value?.friends ?? []);
const stats = computed(() => {
  const wishes = dashboard.value?.wishlistCount ?? 0;
  const reservations = dashboard.value?.reservationCount ?? 0;
  return [
    {
      to: { name: "friends" },
      icon: "friends",
      tone: "SAGE",
      value: people.value.length,
      label: plural("dashboard.friendsCount", people.value.length),
    },
    {
      to: { name: "wishlist" },
      icon: "wishlist",
      tone: "PEACH",
      value: wishes,
      label: plural("dashboard.wishesCount", wishes),
    },
    {
      to: { name: "reservations" },
      icon: "reservations",
      tone: "LAVENDER",
      value: reservations,
      label: plural("dashboard.reservationsCount", reservations),
    },
  ] as const;
});
</script>

<template>
  <PageHeader
    :eyebrow="t('dashboard.eyebrow')"
    :title="t('dashboard.title', { name: firstName })"
    :description="t('dashboard.description')"
  />
  <ResourceState :loading="loading" :failed="loadFailed" @retry="reload">
    <WelcomeBanner />
    <div
      class="grid grid-cols-3 gap-4 my-[22px] mb-[36px] max-lg:gap-3 max-md:mt-[15px] max-md:mb-[28px] max-md:gap-2"
    >
      <StatCard v-for="stat in stats" :key="stat.icon" v-bind="stat" />
    </div>
    <section class="mt-[33px]">
      <SectionHeading
        :title="t('dashboard.friendsWishlists')"
        :count="people.length"
        :description="t('dashboard.friendsPeek')"
      >
        <TextLink :to="{ name: 'friends' }">{{ t("dashboard.allFriends") }}</TextLink>
      </SectionHeading>
      <div class="grid grid-cols-4 gap-[15px] max-lg:grid-cols-2 max-md:gap-[11px] xl:gap-[22px]">
        <FriendCard v-for="person in people" :key="person.id" :friend="person" />
      </div>
      <EmptyState
        v-if="!people.length"
        :title="t('dashboard.emptyTitle')"
        :description="t('dashboard.emptyDescription')"
      >
        <AppButton :to="{ name: 'friends' }">{{ t("friends.add") }}</AppButton>
      </EmptyState>
    </section>
  </ResourceState>
</template>
