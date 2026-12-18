<script setup lang="ts">
import { useI18n } from "../i18n";
import LanguageSwitcher from "../components/LanguageSwitcher.vue";
import BrandLogo from "../components/BrandLogo.vue";
import GiftArt from "../components/GiftArt.vue";

// Shell of the pages for a visitor who is not signed in. The page content goes in the default slot.
const { t } = useI18n();
</script>

<template>
  <div class="grid min-h-screen grid-cols-2 bg-card max-md:grid-cols-1 max-md:grid-rows-[auto_1fr]">
    <LanguageSwitcher class="fixed top-5 right-6 z-[5]" />
    <section
      class="flex flex-col justify-between bg-hero px-[65px] py-[45px] max-lg:p-[35px] max-md:px-[25px] max-md:py-[22px]"
    >
      <BrandLogo :to="{ name: 'sign-in' }" />
      <div class="my-[70px] max-md:hidden">
        <div
          class="font-heading text-[46px] leading-[1.25] font-[750] tracking-[-1.2px] max-lg:text-[37px]"
        >
          {{ t("account.storyTitleLine1") }}
          <br />
          {{ t("account.storyTitleLine2") }}
        </div>
        <p class="mt-5">{{ t("account.storyDescription") }}</p>
        <GiftArt class="relative mx-auto my-10 w-[290px] max-lg:[transform:scale(0.9)]" />
      </div>
      <span class="text-xs text-muted-foreground max-md:hidden">
        {{ t("account.storyFooter") }}
      </span>
    </section>
    <section
      class="w-full max-w-[420px] self-center justify-self-center p-[30px] max-md:mx-auto max-md:my-[30px] max-md:max-w-[440px] max-md:p-[25px]"
    >
      <slot />
    </section>
  </div>
</template>
