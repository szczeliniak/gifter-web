<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from "vue-router";
import AppSpinner from "./AppSpinner.vue";

const props = withDefaults(
  defineProps<{
    /** "danger-outline" only opens a destructive action, "danger" carries it out. */
    variant?: "primary" | "secondary" | "danger" | "danger-outline";
    size?: "default" | "small" | "block";
    /** Renders a link styled as a button. */
    to?: RouteLocationRaw | undefined;
    /** Shows that the action started by this button is still running, and blocks the button. */
    loading?: boolean;
    disabled?: boolean;
  }>(),
  { variant: "primary", size: "default", to: undefined, loading: false, disabled: false },
);

const variants = {
  primary: "border-transparent bg-primary text-primary-foreground hover:brightness-95",
  secondary: "border-border bg-card text-foreground",
  danger: "border-transparent bg-destructive text-primary-foreground",
  "danger-outline": "border-border bg-card text-destructive",
};
const sizes = {
  default: "px-[17px] py-3 text-xs",
  small: "px-3 py-[9px] text-xs",
  block: "w-full px-[17px] py-3 text-md",
};
</script>

<template>
  <component
    :is="props.to ? RouterLink : 'button'"
    v-bind="props.to ? { to: props.to } : { type: 'button', disabled: disabled || loading }"
    class="inline-flex items-center justify-center gap-2 rounded-[7px] border font-semibold whitespace-nowrap transition-[translate,background-color] duration-150 hover:-translate-y-px"
    :class="[variants[variant], sizes[size]]"
    :aria-busy="loading || undefined"
  >
    <AppSpinner v-if="loading" class="size-3.5 border-current border-t-transparent" />
    <slot />
  </component>
</template>
