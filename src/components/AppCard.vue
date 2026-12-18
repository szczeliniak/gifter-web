<script setup lang="ts">
import type { Component } from "vue";

withDefaults(defineProps<{ as?: string | Component }>(), { as: "div" });
</script>

<template>
  <component :is="as" class="rounded-[12px] border bg-card"><slot /></component>
</template>
