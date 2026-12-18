<script setup lang="ts">
import { computed } from "vue";
import type { MyWishlistItem, WishlistItem, WishlistItemCapability } from "../lib/gifter";
import AppIcon from "./AppIcon.vue";
import { useI18n } from "../i18n";
import AppButton from "./AppButton.vue";
import AppCard from "./AppCard.vue";
import BowIcon from "./BowIcon.vue";
import AppPill from "./AppPill.vue";
import IconButton from "./IconButton.vue";
import ItemIcon from "./ItemIcon.vue";

const props = defineProps<{ item: MyWishlistItem | WishlistItem; busy: boolean }>();
defineEmits<{ reserve: []; edit: []; remove: [] }>();
const { t } = useI18n();

const isSuggestion = computed(() => props.item.kind === "SUGGESTION");
/** Missing on the own list, where the backend does not tell. */
const availability = computed(() => {
  if (!("reserved" in props.item)) return null;
  return props.item.reserved
    ? ({ tone: "muted", label: "wishlist.reserved" } as const)
    : ({ tone: "sage", label: "wishlist.available" } as const);
});
const can = (capability: WishlistItemCapability) => props.item.capabilities.includes(capability);
</script>

<template>
  <AppCard
    as="article"
    class="flex items-center gap-[18px] p-[23px] shadow-card max-md:flex-wrap max-md:items-start max-md:gap-3 max-md:p-[17px]"
  >
    <ItemIcon class="text-[26px]" :tone="isSuggestion ? 'LAVENDER' : 'PEACH'">
      <AppIcon v-if="isSuggestion" name="sparkle" />
      <BowIcon v-else />
    </ItemIcon>
    <div class="min-w-0 flex-1 max-md:min-w-[calc(100%-55px)]">
      <span
        v-if="isSuggestion"
        class="mb-[7px] inline-flex items-center gap-[5px] text-2xs text-lavender-ink"
      >
        <AppIcon name="secret" />
        {{ t("wishlist.secret") }}
      </span>
      <h3 class="mb-[7px] text-[15px] max-md:text-md">{{ item.name }}</h3>
      <p class="max-w-[500px] text-sm max-md:text-xs">
        {{ item.description || t("wishlist.fallbackDescription") }}
      </p>
    </div>
    <div
      class="flex shrink-0 items-center gap-[14px] max-lg:flex-col max-lg:gap-[9px] max-md:w-full max-md:flex-row max-md:justify-end max-md:pt-[5px]"
    >
      <AppPill v-if="availability" :tone="availability.tone">
        {{ t(availability.label) }}
      </AppPill>
      <AppButton v-if="can('CAN_RESERVE')" size="small" :disabled="busy" @click="$emit('reserve')">
        {{ t("wishlist.reserve") }}
      </AppButton>
      <div v-if="can('CAN_EDIT') || can('CAN_DELETE')" class="flex gap-1">
        <IconButton
          v-if="can('CAN_EDIT')"
          :disabled="busy"
          :aria-label="t('wishlist.edit', { name: item.name })"
          @click="$emit('edit')"
        >
          <AppIcon name="edit" class="text-[17px]" />
        </IconButton>
        <IconButton
          v-if="can('CAN_DELETE')"
          :disabled="busy"
          :aria-label="t('wishlist.delete', { name: item.name })"
          @click="$emit('remove')"
        >
          <AppIcon name="close" class="text-[17px]" />
        </IconButton>
      </div>
    </div>
  </AppCard>
</template>
