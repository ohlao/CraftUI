<script setup lang="ts">
// 数值步进器 Stepper（与流程步进 UiStepper 区分）：Reka NumberField 提供
// 长按连发、键盘上下/Home/End 与本地化格式；这里补数字滚动方向反馈。
import { computed, onBeforeUnmount, ref, watch } from "vue";
import {
  NumberFieldRoot,
  NumberFieldInput,
  NumberFieldIncrement,
  NumberFieldDecrement,
} from "reka-ui";
import { computeHoldRepeatDelay, playTactileSound } from "@ai-design-system/effects";
import UiField from "./UiField.vue";
defineOptions({ inheritAttrs: false });
const model = defineModel<number | undefined>();
const props = withDefaults(
  defineProps<{
    label: string;
    hint?: string;
    error?: string;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    locale?: string;
    formatOptions?: Intl.NumberFormatOptions;
    name?: string;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
    size?: "sm" | "md" | "lg";
    variant?: "default" | "capsule" | "flip" | "scrub";
    accelerate?: boolean;
    sound?: boolean;
  }>(),
  { step: 1, locale: "zh-CN", size: "md", variant: "default", accelerate: true, sound: false },
);
const roll = ref<"up" | "down" | undefined>(undefined);
const scrubbing = ref(false);
const scrubOffset = ref(0);
let rollTimer: ReturnType<typeof setTimeout> | undefined;
let holdTimer: ReturnType<typeof setTimeout> | undefined;
let scrubPointerId: number | null = null;
let scrubAnchorX = 0;

const isCapsuleCollapsed = computed(() => {
  if (props.variant !== "capsule") return false;
  const floor = props.min ?? 0;
  return model.value === undefined || model.value <= floor;
});

function clampNext(raw: number): number {
  const safeStep = props.step > 0 ? props.step : 1;
  const decimals = String(safeStep).includes(".") ? String(safeStep).split(".")[1].length : 0;
  const base = props.min ?? 0;
  let next = base + Math.round((raw - base) / safeStep) * safeStep;
  if (decimals > 0) next = Number(next.toFixed(decimals));
  if (props.min !== undefined && next < props.min) next = props.min;
  if (props.max !== undefined && next > props.max) next = props.max;
  return next;
}

function stepBy(delta: number) {
  if (props.disabled || props.readonly) return;
  const origin = model.value ?? props.min ?? 0;
  const next = clampNext(origin + delta);
  if (next !== model.value) {
    model.value = next;
  }
}

function stopHold() {
  clearTimeout(holdTimer);
  holdTimer = undefined;
}

function startAccelerateHold(delta: number, event: PointerEvent) {
  if (!props.accelerate || props.disabled || props.readonly || event.button !== 0) return;
  stopHold();
  let count = 0;
  const schedule = (delay: number) => {
    holdTimer = setTimeout(() => {
      stepBy(delta);
      count += 1;
      schedule(computeHoldRepeatDelay(count));
    }, delay);
  };
  schedule(380);
}

function onScrubPointerDown(event: PointerEvent) {
  if (props.variant !== "scrub" || props.disabled || props.readonly || event.button !== 0) return;
  scrubPointerId = event.pointerId;
  scrubAnchorX = event.clientX;
  scrubbing.value = true;
  scrubOffset.value = 0;
  try {
    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
  } catch {
    // Ignore synthetic events without active pointer capture.
  }
}

function onScrubPointerMove(event: PointerEvent) {
  if (scrubPointerId === null || event.pointerId !== scrubPointerId) return;
  const dx = event.clientX - scrubAnchorX;
  const threshold = 18;
  const steps = Math.trunc(dx / threshold);
  if (steps !== 0) {
    stepBy(steps * props.step);
    scrubAnchorX += steps * threshold;
  }
  const rem = event.clientX - scrubAnchorX;
  scrubOffset.value = Math.max(-10, Math.min(10, rem * 0.45));
}

function stopScrub() {
  scrubPointerId = null;
  scrubbing.value = false;
  scrubOffset.value = 0;
}

onBeforeUnmount(() => {
  clearTimeout(rollTimer);
  stopHold();
});

watch(model, (next, prev) => {
  if (next === undefined || prev === undefined || next === prev) return;
  if (props.sound) playTactileSound("tap");
  roll.value = undefined;
  requestAnimationFrame(() => {
    roll.value = next > prev ? "up" : "down";
    clearTimeout(rollTimer);
    rollTimer = setTimeout(() => {
      roll.value = undefined;
    }, 420);
  });
});
</script>
<template>
  <UiField
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    v-slot="field"
  >
    <NumberFieldRoot
      v-model="model"
      :id="field.id"
      :min="min"
      :max="max"
      :step="step"
      :locale="locale"
      :format-options="formatOptions"
      :name="name"
      :disabled="disabled"
      :readonly="readonly"
      :disable-wheel-change="true"
      class="ui-number-input"
      :data-size="size"
      :data-variant="variant !== 'default' ? variant : undefined"
      :data-collapsed="isCapsuleCollapsed ? 'true' : undefined"
      :data-scrubbing="scrubbing ? 'true' : undefined"
      :data-sound="sound ? 'true' : undefined"
      :data-roll="roll"
      :data-invalid="field.invalid || undefined"
      :style="variant === 'scrub' ? { '--ui-num-scrub-x': `${scrubOffset.toFixed(1)}px` } : undefined"
    >
      <NumberFieldDecrement
        class="ui-number-step ui-number-dec"
        :aria-label="'减少' + label"
        @pointerdown="startAccelerateHold(-step, $event)"
        @pointerup="stopHold"
        @pointerleave="stopHold"
        @pointercancel="stopHold"
      >−</NumberFieldDecrement>
      <NumberFieldInput
        v-bind="$attrs"
        class="ui-number-value"
        inputmode="decimal"
        :required="required"
        :aria-invalid="field.invalid"
        :aria-describedby="
          [field.describedby, unit ? field.id + '-unit' : undefined]
            .filter(Boolean)
            .join(' ') || undefined
        "
        :aria-required="required"
        @pointerdown="onScrubPointerDown"
        @pointermove="onScrubPointerMove"
        @pointerup="stopScrub"
        @pointercancel="stopScrub"
      />
      <span v-if="unit" :id="field.id + '-unit'" class="ui-number-unit">{{
        unit
      }}</span>
      <NumberFieldIncrement
        class="ui-number-step ui-number-inc"
        :aria-label="'增加' + label"
        @pointerdown="startAccelerateHold(step, $event)"
        @pointerup="stopHold"
        @pointerleave="stopHold"
        @pointercancel="stopHold"
      >+</NumberFieldIncrement>
    </NumberFieldRoot>
  </UiField>
</template>
