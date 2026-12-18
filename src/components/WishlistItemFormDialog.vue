<script setup lang="ts">
import { computed } from "vue";
import * as z from "zod/mini";
import { useValidatedForm } from "../composables/useValidatedForm";
import { optionalText, requiredText } from "../lib/validation";
import type { MyWishlistItem, WishlistItemKind } from "../lib/gifter";
import { useI18n } from "../i18n";
import FormDialog from "./FormDialog.vue";
import FormField from "./FormField.vue";

const props = defineProps<{
  kind: WishlistItemKind;
  item?: MyWishlistItem | undefined;
  busy: boolean;
}>();
const emit = defineEmits<{
  submit: [fields: { name: string; description: string }];
  close: [];
}>();

const { t } = useI18n();
const { model, error, submitter } = useValidatedForm(
  z.object({
    name: requiredText(100, "validation.nameRequired"),
    description: optionalText(500),
  }),
  { name: props.item?.name ?? "", description: props.item?.description ?? "" },
);
const name = model("name");
const description = model("description");
const submit = submitter((fields) => emit("submit", fields));
const title = computed(() => {
  if (props.kind === "SUGGESTION") {
    return t(props.item ? "wishlist.editSuggestion" : "wishlist.suggestGift");
  }
  return t(props.item ? "wishlist.editIdea" : "wishlist.addToList");
});
</script>

<template>
  <FormDialog
    :title="title"
    :description="t('wishlist.formDescription')"
    :cancel-label="t('common.cancel')"
    :submit-label="t(kind === 'SUGGESTION' ? 'wishlist.saveSuggestion' : 'wishlist.saveIdea')"
    :busy="busy"
    @submit="submit"
    @close="$emit('close')"
  >
    <FormField v-slot="{ field }" :label="t('wishlist.giftName')" :error="error('name')">
      <input v-bind="field" v-model="name" required maxlength="100" autofocus />
    </FormField>
    <FormField v-slot="{ field }" :label="t('wishlist.moreDetail')" :error="error('description')">
      <textarea v-bind="field" v-model="description" rows="3" maxlength="500" />
    </FormField>
  </FormDialog>
</template>
