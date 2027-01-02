<script setup lang="ts">
// 统一滑块：单值 [v] 与多端点区间 [start, end]（替代 UiRangeSlider）。
// 刻度吸附走 step；ticks 画刻度，bubble 在悬停/聚焦/拖动时浮现值气泡。
import { computed, ref } from "vue";
import { SliderRoot, SliderTrack, SliderRange, SliderThumb } from "reka-ui";
import { computeElasticStretch, playTactileSound } from "@ai-design-system/effects";

export interface UiSliderPreset {
  value: number;
  label: string;
}

const model = defineModel<number[]>({ default: () => [50] });
const props = withDefaults(
  defineProps<{
    label: string;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    name?: string;
    unit?: string;
    /** true 按 step 画刻度（过密自动抽稀），数字为刻度段数。 */
    ticks?: boolean | number;
    /** 刻度下显示数值（仅 ticks 时）。 */
    tickLabels?: boolean;
    /** 两端显示 min/max。 */
    showScale?: boolean;
    bubble?: boolean;
    variant?: "default" | "lens" | "elastic" | "detent";
    presets?: ReadonlyArray<UiSliderPreset>;
    sound?: boolean;
    formatValue?: (value: number) => string;
  }>(),
  { min: 0, max: 100, step: 1, unit: "", bubble: true, variant: "default", sound: false },
);
const emit = defineEmits<{ commit: [value: number[]] }>();
const elasticX = ref(0);
let elasticRect: DOMRect | null = null;
let elasticActive = false;

function handleUpdate(next: number[] | undefined) {
  const arr = next || [];
  if (props.sound && arr.join(",") !== model.value.join(",")) {
    playTactileSound("snap");
  }
  model.value = arr;
}

function selectPreset(presetValue: number) {
  if (props.disabled) return;
  const clamped = Math.min(props.max, Math.max(props.min, presetValue));
  const next = model.value.length > 1 ? [model.value[0], clamped] : [clamped];
  handleUpdate(next);
  emit("commit", next);
}

function onSliderPointerDown(event: PointerEvent) {
  if (props.variant !== "elastic" || props.disabled) return;
  elasticActive = true;
  elasticRect = (event.currentTarget as HTMLElement | null)?.getBoundingClientRect() ?? null;
}

function onSliderPointerMove(event: PointerEvent) {
  if (!elasticActive || !elasticRect || props.disabled) return;
  elasticX.value = computeElasticStretch(event.clientX, elasticRect.left, elasticRect.right);
}

function releaseElastic() {
  elasticActive = false;
  elasticRect = null;
  elasticX.value = 0;
}

const format = (value: number) =>
  props.formatValue ? props.formatValue(value) : `${value}${props.unit}`;
const tickValues = computed<number[]>(() => {
  if (!props.ticks) return [];
  const span = props.max - props.min;
  if (!(span > 0)) return [];
  let segments: number;
  if (typeof props.ticks === "number") {
    segments = Math.max(1, Math.min(40, Math.floor(props.ticks)));
  } else {
    const byStep = props.step > 0 ? Math.round(span / props.step) : 10;
    segments = Math.max(1, Math.min(20, byStep));
  }
  return Array.from({ length: segments + 1 }, (_, i) =>
    Number((props.min + (span * i) / segments).toFixed(6)),
  );
});
const pct = (value: number) =>
  ((value - props.min) / (props.max - props.min || 1)) * 100;
const tickActive = (value: number) => {
  const values = model.value;
  if (!values.length) return false;
  return value >= Math.min(...values) && value <= Math.max(...values);
};
</script>
<template>
  <div
    class="ui-field ui-slider-field"
    :data-variant="variant !== 'default' ? variant : undefined"
    :data-sound="sound ? 'true' : undefined"
    :style="variant === 'elastic' ? { '--ui-slider-elastic-x': `${elasticX.toFixed(1)}px` } : undefined"
  >
    <div class="ui-progress-label">
      <span>{{ label }}</span>
      <output>{{ model.map(format).join(" – ") }}</output>
    </div>
    <div
      class="ui-slider-wrap"
      @pointerdown="onSliderPointerDown"
      @pointermove="onSliderPointerMove"
      @pointerup="releaseElastic"
      @pointercancel="releaseElastic"
    >
      <SliderRoot
        :model-value="model"
        :min="min"
        :max="max"
        :step="step"
        :disabled="disabled"
        :name="name"
        class="ui-slider"
        :data-variant="variant !== 'default' ? variant : undefined"
        @update:model-value="handleUpdate"
        @value-commit="emit('commit', $event)"
      >
        <SliderTrack class="ui-slider-track">
          <SliderRange class="ui-slider-range" />
        </SliderTrack>
        <SliderThumb
          v-for="(value, i) in model"
          :key="i"
          class="ui-slider-thumb"
          :aria-label="
            model.length > 2
              ? label + ' 第' + (i + 1) + '个值'
              : model.length > 1
                ? label + ' ' + (i === 0 ? '下限' : '上限')
                : label
          "
          :aria-valuetext="format(value)"
        >
          <span v-if="bubble" class="ui-slider-bubble" aria-hidden="true">{{
            format(value)
          }}</span>
        </SliderThumb>
      </SliderRoot>
      <div v-if="tickValues.length" class="ui-slider-ticks" aria-hidden="true">
        <template v-for="tick in tickValues" :key="tick">
          <span
            class="ui-slider-tick"
            :data-active="tickActive(tick) || undefined"
            :style="{ left: pct(tick) + '%' }"
          />
          <span
            v-if="tickLabels"
            class="ui-slider-tick-label"
            :style="{ left: pct(tick) + '%' }"
            >{{ format(tick) }}</span
          >
        </template>
      </div>
      <div v-else-if="showScale" class="ui-slider-scale" aria-hidden="true">
        <span>{{ format(min) }}</span>
        <span>{{ format(max) }}</span>
      </div>
      <div v-if="presets?.length" class="ui-slider-presets" role="group" :aria-label="label + ' 快捷挡位'">
        <button
          v-for="p in presets"
          :key="p.value"
          type="button"
          class="ui-slider-preset"
          :aria-pressed="model[model.length - 1] === p.value"
          :disabled="disabled"
          @click="selectPreset(p.value)"
        >
          {{ p.label }}
        </button>
      </div>
    </div>
  </div>
</template>
