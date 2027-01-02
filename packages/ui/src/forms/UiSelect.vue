<script setup lang="ts">
import { computed, useId } from "vue";
defineOptions({ inheritAttrs: false });
const model = defineModel<string>({ default: "" });
const props = defineProps<{
  label: string;
  options: ReadonlyArray<{ value: string; label: string; disabled?: boolean }>;
  hint?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  hideLabel?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "outline" | "filled" | "ghost";
  layout?: "vertical" | "horizontal" | "inline" | "settings-row";
}>();
const id = useId();
const describedby = computed(() => (props.error || props.hint ? `${id}-help` : undefined));
</script>
<template>
  <div class="ui-field" :data-layout="layout && layout !== 'vertical' ? layout : undefined">
    <label :for="id" :class="{ 'ui-sr-only': hideLabel }">{{ label }}<span v-if="required" aria-hidden="true"> *</span></label
    ><select
      v-bind="$attrs"
      class="ui-input"
      :data-size="size && size !== 'md' ? size : undefined"
      :data-variant="variant && variant !== 'outline' ? variant : undefined"
      :id="id"
      v-model="model"
      :required="required"
      :aria-describedby="describedby"
      :aria-invalid="error ? true : undefined"
    >
      <option v-if="placeholder !== undefined" value="" disabled>
        {{ placeholder }}
      </option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
    <small v-if="error || hint" :id="`${id}-help`" :class="error ? 'ui-error' : undefined">
      {{ error || hint }}
    </small>
  </div>
</template>
