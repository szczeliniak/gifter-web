<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from "vue-router";

/** A highlighted call to action. Without `to` it is plain text, for use inside a linked card. */
withDefaults(defineProps<{ to?: RouteLocationRaw | undefined }>(), { to: undefined });
</script>

<template>
  <component
    :is="to ? RouterLink : 'span'"
    v-bind="to ? { to } : {}"
    class="inline-flex items-center gap-[7px] text-2xs font-semibold text-primary"
  >
    <slot />
  </component>
</template>
