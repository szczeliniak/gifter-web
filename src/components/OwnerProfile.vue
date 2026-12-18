<script setup lang="ts">
import { computed } from "vue";
import type { WishlistOwner } from "../lib/gifter";
import { useI18n } from "../i18n";
import ProfileCard from "./ProfileCard.vue";

const props = defineProps<{ owner: WishlistOwner }>();
const { t } = useI18n();
// A label before each number reads right for any count, without plural forms.
const counts = computed(() => [
  { label: t("owner.received"), value: props.owner.receivedCount },
  { label: t("owner.given"), value: props.owner.givenCount },
]);
</script>

<template>
  <ProfileCard class="mb-[22px]" :name="owner.name" :color="owner.color" :bio="owner.bio">
    <dl class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
      <div v-for="count in counts" :key="count.label" class="flex gap-1.5">
        <dt class="text-muted-foreground">{{ count.label }}:</dt>
        <dd class="m-0 font-semibold">{{ count.value }}</dd>
      </div>
    </dl>
  </ProfileCard>
</template>
