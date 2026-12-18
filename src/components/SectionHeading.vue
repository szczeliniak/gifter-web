<script setup lang="ts">
defineProps<{ title: string; count: number; description?: string }>();
</script>

<template>
  <div class="mb-[19px] flex items-center justify-between gap-3 max-md:gap-2.5">
    <div>
      <h2 class="flex items-center gap-2 text-[18px] max-md:text-[16px]">
        {{ title }}
        <span
          class="min-w-[22px] rounded-[5px] bg-secondary px-[7px] py-[3px] font-sans text-2xs font-medium tracking-normal text-muted-foreground"
        >
          {{ count }}
        </span>
      </h2>
      <p v-if="description" class="mt-1.5 text-xs max-md:text-2xs">{{ description }}</p>
    </div>
    <slot />
  </div>
</template>
