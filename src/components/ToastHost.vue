<script setup lang="ts">
import { toastHost, toastMessage, toastType } from "../lib/toast";

// Screen readers announce changes inside a live region that was already on the page, so both regions
// stay mounted and only the message inside appears and disappears.
const kinds = ["success", "error"] as const;
</script>

<template>
  <Teleport :to="toastHost ?? 'body'">
    <div
      v-for="kind in kinds"
      :key="kind"
      class="fixed right-6 bottom-6 z-[90]"
      :role="kind === 'error' ? 'alert' : 'status'"
    >
      <div
        v-if="toastMessage && toastType === kind"
        class="rounded-[10px] border bg-card px-[18px] py-[13px] font-semibold shadow-toast"
        :class="kind === 'error' ? 'border-toast-error-border text-toast-error' : 'text-foreground'"
      >
        {{ toastMessage }}
      </div>
    </div>
  </Teleport>
</template>
