<script setup lang="ts">
import type { UiListDensity } from "./UiList.vue";

export type UiCollectionViewMode = "table" | "list" | "grid";

const searchModel = defineModel<string>("search");
const viewModel = defineModel<UiCollectionViewMode>("view");
const densityModel = defineModel<UiListDensity>("density");

withDefaults(
  defineProps<{
    searchable?: boolean;
    searchPlaceholder?: string;
    matchedCount?: number;
    totalCount?: number;
    countUnit?: string;
    views?: ReadonlyArray<UiCollectionViewMode>;
    densitySelectable?: boolean;
    variant?: "bar" | "embedded" | "minimal";
    label?: string;
  }>(),
  {
    searchable: false,
    searchPlaceholder: "搜索…",
    countUnit: "条",
    densitySelectable: false,
    variant: "bar",
    label: "集合工具栏",
  },
);

const VIEW_LABELS: Record<UiCollectionViewMode, string> = {
  table: "表格",
  list: "列表",
  grid: "宫格",
};

const DENSITY_LABELS: Record<UiListDensity, string> = {
  compact: "紧凑",
  comfortable: "标准",
  spacious: "宽松",
};
</script>

<template>
  <div
    class="ui-collection-toolbar"
    :data-variant="variant !== 'bar' ? variant : undefined"
    role="toolbar"
    :aria-label="label"
  >
    <div class="ui-collection-toolbar-start">
      <input
        v-if="searchable || searchModel !== undefined"
        v-model="searchModel"
        type="search"
        class="ui-input ui-collection-search"
        data-size="sm"
        :placeholder="searchPlaceholder"
        :aria-label="searchPlaceholder"
      />
      <div v-if="$slots.filters" class="ui-collection-filters">
        <slot name="filters" />
      </div>
    </div>
    <div class="ui-collection-toolbar-end">
      <span v-if="matchedCount !== undefined" class="ui-collection-count" aria-live="polite">
        <strong>{{ matchedCount }}</strong
        ><template v-if="totalCount !== undefined"> / {{ totalCount }}</template>
        {{ countUnit }}
      </span>
      <div
        v-if="densitySelectable && densityModel !== undefined"
        class="ui-collection-seg"
        role="group"
        aria-label="信息密度"
      >
        <button
          v-for="d in (['compact', 'comfortable', 'spacious'] as const)"
          :key="d"
          type="button"
          class="ui-collection-seg-btn"
          :aria-pressed="densityModel === d"
          @click="densityModel = d"
        >
          {{ DENSITY_LABELS[d] }}
        </button>
      </div>
      <div
        v-if="views && views.length > 1 && viewModel !== undefined"
        class="ui-collection-seg"
        role="group"
        aria-label="视图切换"
      >
        <button
          v-for="mode in views"
          :key="mode"
          type="button"
          class="ui-collection-seg-btn"
          :aria-pressed="viewModel === mode"
          @click="viewModel = mode"
        >
          {{ VIEW_LABELS[mode] }}
        </button>
      </div>
      <div v-if="$slots.actions" class="ui-actions">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>
