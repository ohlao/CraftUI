<script setup lang="ts">
import { computed, ref } from "vue";
export type UiTableVariant = "surface" | "ghost" | "floating" | "spreadsheet";
export type UiTableContainer = "card" | "embedded" | "full-bleed";
export type UiTableDensity = "compact" | "comfortable" | "spacious";

const props = withDefaults(
  defineProps<{
    caption?: string;
    variant?: UiTableVariant;
    container?: UiTableContainer;
    density?: UiTableDensity;
    striped?: boolean;
    responsive?: "scroll" | "stack";
    stickyHeader?: boolean;
    maxHeight?: string | number;
  }>(),
  {
    caption: "数据表格",
    variant: "surface",
    container: "card",
    density: "comfortable",
    striped: false,
    responsive: "scroll",
  },
);
const emit = defineEmits<{ scroll: [event: Event] }>();
const scrollEl = ref<HTMLElement | null>(null);
const scrollStyle = computed(() =>
  props.maxHeight != null
    ? {
        maxHeight:
          typeof props.maxHeight === "number"
            ? `${props.maxHeight}px`
            : props.maxHeight,
      }
    : undefined,
);
defineExpose({ scrollEl });
</script>
<template>
  <div
    ref="scrollEl"
    class="ui-table-scroll"
    :data-variant="variant !== 'surface' ? variant : undefined"
    :data-container="container !== 'card' ? container : undefined"
    :data-density="density !== 'comfortable' ? density : undefined"
    :data-sticky-header="stickyHeader || undefined"
    :style="scrollStyle"
    tabindex="0"
    role="region"
    :aria-label="caption"
    @scroll.passive="emit('scroll', $event)"
  >
    <table
      class="ui-table"
      :data-variant="variant !== 'surface' ? variant : undefined"
      :data-density="density !== 'comfortable' ? density : undefined"
      :data-striped="striped ? 'true' : undefined"
      :data-responsive="responsive !== 'scroll' ? responsive : undefined"
    >
      <caption class="ui-sr-only">
        {{
          caption
        }}
      </caption>
      <thead>
        <slot name="head" />
      </thead>
      <tbody>
        <slot />
      </tbody>
    </table>
  </div>
</template>
