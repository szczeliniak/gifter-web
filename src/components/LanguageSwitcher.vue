<script setup lang="ts">
import { useI18n, type Locale } from "../i18n";

const { locale, setLocale, t } = useI18n();

function changeLocale(event: Event) {
  setLocale((event.target as HTMLSelectElement).value as Locale);
}
</script>

<template>
  <label
    class="inline-flex items-center gap-[7px] text-xs leading-none font-[550] text-muted-foreground"
  >
    <span>{{ t("language") }}</span>
    <select
      class="h-[34px] cursor-pointer rounded-full border border-input bg-card pr-[25px] pl-2.5 text-foreground"
      :value="locale"
      :aria-label="t('language')"
      @change="changeLocale"
    >
      <option value="en">{{ t("language.english") }}</option>
      <option value="pl">{{ t("language.polish") }}</option>
    </select>
  </label>
</template>
