<script setup lang="ts">
import { useI18n } from "../i18n";
import AppButton from "./AppButton.vue";
import AppPill from "./AppPill.vue";
import GiftArt from "./GiftArt.vue";
import AppIcon from "./AppIcon.vue";

const { t } = useI18n();
</script>

<template>
  <section
    class="flex min-h-[291px] items-center justify-between overflow-hidden rounded-[15px] border bg-hero px-9 py-[30px] max-lg:p-[27px] max-md:relative max-md:min-h-[267px] max-md:px-[22px] max-md:py-[25px] xl:min-h-[320px]"
  >
    <div class="relative z-[1] max-md:max-w-[230px]">
      <AppPill tone="hero">
        <AppIcon name="sparkle" />
        {{ t("dashboard.welcomePill") }}
      </AppPill>
      <h2
        class="mt-3.5 mb-[11px] text-[33px] leading-[1.25] font-[750] tracking-[-1.25px] max-md:text-[28px]"
      >
        {{ t("dashboard.welcomeTitleLine1") }}
        <br />
        {{ t("dashboard.welcomeTitleLine2") }}
      </h2>
      <p class="mb-[21px] text-xs leading-[1.8] max-md:max-w-[205px] max-md:text-2xs">
        {{ t("dashboard.welcomeDescription") }}
      </p>
      <AppButton
        :to="{ name: 'wishlist' }"
        class="max-md:px-[13px] max-md:py-[11px] max-md:text-2xs"
      >
        {{ t("dashboard.addToWishlist") }}
      </AppButton>
    </div>
    <GiftArt
      class="relative mr-0.5 w-[290px] max-lg:w-[230px] max-lg:[transform:scale(0.9)] max-md:absolute max-md:top-9 max-md:-right-[40px] max-md:[transform:scale(0.65)] max-md:opacity-85"
    />
  </section>
</template>
