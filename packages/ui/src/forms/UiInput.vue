<script setup lang="ts">
import { onBeforeUnmount, ref, useId, watch } from "vue";

defineOptions({ inheritAttrs: false });
const model = defineModel<string>({ default: "" });
const props = withDefaults(
  defineProps<{
    label: string;
    hint?: string;
    error?: string;
    type?: string;
    required?: boolean;
    size?: "sm" | "md" | "lg";
    variant?: "outline" | "filled" | "ghost" | "underline";
    layout?: "vertical" | "horizontal" | "inline" | "settings-row";
  }>(),
  { type: "text" },
);
const id = useId();

const shaking = ref(false);
let shakeTimer: ReturnType<typeof setTimeout> | null = null;

watch(
  () => props.error,
  (next, prev) => {
    if (!next || next === prev) return;
    shaking.value = false;
    // Restart the animation even if a previous shake is still running;
    // the input itself is never remounted, so focus is preserved.
    requestAnimationFrame(() => {
      shaking.value = true;
      if (shakeTimer) clearTimeout(shakeTimer);
      shakeTimer = setTimeout(() => {
        shaking.value = false;
        shakeTimer = null;
      }, 450);
    });
  },
);

onBeforeUnmount(() => {
  if (shakeTimer) clearTimeout(shakeTimer);
});
</script>
<template>
  <div class="ui-field" :data-layout="layout && layout !== 'vertical' ? layout : undefined">
    <label :for="id"
      >{{ label }}<span v-if="required" aria-hidden="true"> *</span></label
    ><input
      v-bind="$attrs"
      :id="id"
      v-model="model"
      class="ui-input"
      :class="{ 'ui-shake': shaking }"
      :data-size="size && size !== 'md' ? size : undefined"
      :data-variant="variant && variant !== 'outline' ? variant : undefined"
      :type="type"
      :required="required"
      :aria-invalid="!!error"
      :aria-describedby="error || hint ? id + '-help' : undefined"
    /><small
      v-if="error || hint"
      :id="id + '-help'"
      :key="error || hint"
      :class="{ 'ui-error': error, 'ui-error-enter': error }"
      >{{ error || hint }}</small
    >
  </div>
</template>
