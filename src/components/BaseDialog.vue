<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from "vue";
import { setToastHost, toastHost } from "../lib/toast";
import { useI18n } from "../i18n";
import AppIcon from "./AppIcon.vue";

// Rendered only while open: the parent mounts it and unmounts it on "close".
const props = defineProps<{
  title: string;
  description: string;
  busy?: boolean;
}>();
const emit = defineEmits<{ close: [] }>();

const { t } = useI18n();
const titleId = useId();
const descriptionId = useId();
const dialogElement = ref<HTMLDialogElement | null>(null);
const previouslyFocused =
  document.activeElement instanceof HTMLElement ? document.activeElement : null;

onMounted(() => {
  dialogElement.value?.showModal();
  // Toasts outside a modal dialog are covered by it and hidden from screen readers.
  setToastHost(dialogElement.value);
});

onBeforeUnmount(() => {
  if (toastHost.value === dialogElement.value) setToastHost(null);
  // The page stays inert until the dialog is closed, so close it before moving focus.
  dialogElement.value?.close();
  previouslyFocused?.focus();
});

function close() {
  if (props.busy) return;
  emit("close");
}

// The browser may close the dialog even though Escape was cancelled.
function handleNativeClose() {
  const dialog = dialogElement.value;
  if (!dialog?.isConnected) return;
  if (props.busy) dialog.showModal();
  else emit("close");
}
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialogElement"
      class="m-auto max-h-[90vh] w-[min(490px,calc(100%-40px))] max-w-none overflow-auto rounded-[17px] border bg-card text-foreground shadow-dialog backdrop:bg-backdrop max-md:w-[calc(100%-72px)]"
      :aria-labelledby="titleId"
      :aria-describedby="descriptionId"
      @click.self="close"
      @keydown.esc.prevent.stop="close"
      @cancel.prevent="close"
      @close="handleNativeClose"
    >
      <!-- The padding sits inside, so a click on the dialog itself is a click on the backdrop. -->
      <div class="relative p-[27px] max-md:p-[23px]">
        <button
          class="absolute top-3.5 right-4 border-0 bg-transparent text-[20px] text-muted-foreground"
          :aria-label="t('common.close')"
          :disabled="busy"
          @click="close"
        >
          <AppIcon name="close" />
        </button>
        <h2 :id="titleId" class="mr-[35px] mb-2 text-[23px] max-md:text-[21px]">{{ title }}</h2>
        <p :id="descriptionId" class="mb-[22px] text-sm">{{ description }}</p>
        <slot />
      </div>
    </dialog>
  </Teleport>
</template>
