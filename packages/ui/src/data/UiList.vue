<script setup lang="ts" generic="T extends UiListItem = UiListItem">
import { computed, type CSSProperties } from "vue";
import UiBadge from "../primitives/UiBadge.vue";
import UiEmptyState from "./UiEmptyState.vue";
import UiSkeleton from "./UiSkeleton.vue";

export type UiListVariant =
  | "stacked"
  | "inset-grouped"
  | "linear"
  | "card-grid"
  | "feed";

export type UiListDensity = "compact" | "comfortable" | "spacious";
export type UiListContainer = "card" | "embedded" | "full-bleed";

export interface UiListItem {
  id: string | number;
  title: string;
  subtitle?: string;
  code?: string;
  meta?: string;
  badge?: string;
  badgeTone?: "neutral" | "accent" | "info" | "success" | "warning" | "danger";
  statusTone?: "neutral" | "info" | "success" | "warning" | "danger";
  group?: string;
  disabled?: boolean;
  href?: string;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<T>;
    variant?: UiListVariant;
    density?: UiListDensity;
    container?: UiListContainer;
    columns?: "auto" | 2 | 3 | 4;
    interactive?: boolean;
    activeId?: string | number | null;
    loading?: boolean;
    loadingRows?: number;
    label?: string;
    emptyTitle?: string;
    emptyDescription?: string;
  }>(),
  {
    variant: "stacked",
    density: "comfortable",
    container: "card",
    columns: "auto",
    interactive: false,
    loading: false,
    loadingRows: 4,
    label: "列表",
    emptyTitle: "暂无记录",
    emptyDescription: "",
  },
);

const emit = defineEmits<{ itemClick: [item: T, index: number] }>();

const groups = computed(() => {
  const hasGroup = props.items.some((it) => Boolean(it.group));
  if (!hasGroup) {
    return [{ group: "", entries: props.items.map((item, idx) => ({ item, idx })) }];
  }
  const map = new Map<string, Array<{ item: T; idx: number }>>();
  props.items.forEach((item, idx) => {
    const key = item.group ?? "";
    const bucket = map.get(key);
    if (bucket) bucket.push({ item, idx });
    else map.set(key, [{ item, idx }]);
  });
  return [...map.entries()].map(([group, entries]) => ({ group, entries }));
});

const gridStyle = computed<CSSProperties | undefined>(() =>
  props.variant === "card-grid" && props.columns !== "auto"
    ? ({ "--ui-list-cols": String(props.columns) } as CSSProperties)
    : undefined,
);

function onRowClick(event: MouseEvent, item: T, idx: number) {
  if (item.disabled || !props.interactive) return;
  const el = event.target as HTMLElement | null;
  if (el?.closest('button, a, input, select, textarea, [role="switch"], [role="checkbox"]')) {
    return;
  }
  emit("itemClick", item, idx);
}

function onRowKeydown(event: KeyboardEvent, item: T, idx: number) {
  if (item.disabled || !props.interactive) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    emit("itemClick", item, idx);
  }
}
</script>

<template>
  <div
    class="ui-list"
    :data-variant="variant"
    :data-density="density !== 'comfortable' ? density : undefined"
    :data-container="container !== 'card' ? container : undefined"
    :data-columns="variant === 'card-grid' && columns !== 'auto' ? String(columns) : undefined"
    :aria-label="label"
    :aria-busy="loading || undefined"
  >
    <UiSkeleton v-if="loading && !items.length" :lines="loadingRows" />
    <template v-else-if="!items.length">
      <slot name="empty">
        <UiEmptyState
          :title="emptyTitle"
          :description="emptyDescription"
          :variant="container === 'embedded' ? 'inline' : 'card'"
        />
      </slot>
    </template>
    <template v-else>
      <div
        v-for="sec in groups"
        :key="sec.group || '__default'"
        class="ui-list-group"
      >
        <h4 v-if="sec.group" class="ui-list-group-title">{{ sec.group }}</h4>
        <ul class="ui-list-items" :style="gridStyle">
          <li
            v-for="{ item, idx } in sec.entries"
            :key="String(item.id)"
            class="ui-list-li"
          >
            <component
              :is="item.href && !item.disabled ? 'a' : 'div'"
              :href="item.href && !item.disabled ? item.href : undefined"
              class="ui-list-item"
              :role="!item.href && interactive && !item.disabled ? 'button' : undefined"
              :tabindex="!item.href && interactive && !item.disabled ? 0 : undefined"
              :data-active="activeId != null && activeId === item.id ? 'true' : undefined"
              :data-disabled="item.disabled ? 'true' : undefined"
              :data-interactive="interactive && !item.disabled ? 'true' : undefined"
              @click="onRowClick($event, item, idx)"
              @keydown="onRowKeydown($event, item, idx)"
            >
              <slot name="item" :item="item" :index="idx">
                <span
                  v-if="variant === 'feed'"
                  class="ui-list-feed-dot"
                  :data-tone="item.statusTone || 'neutral'"
                  aria-hidden="true"
                />
                <div v-if="$slots.leading" class="ui-list-leading">
                  <slot name="leading" :item="item" :index="idx" />
                </div>
                <span
                  v-else-if="item.statusTone && variant !== 'feed'"
                  class="ui-list-status-dot"
                  :data-tone="item.statusTone"
                  aria-hidden="true"
                />
                <div class="ui-list-main">
                  <div class="ui-list-head">
                    <code v-if="item.code" class="ui-list-code">{{ item.code }}</code>
                    <strong class="ui-list-title">{{ item.title }}</strong>
                    <UiBadge
                      v-if="item.badge"
                      :tone="item.badgeTone || 'neutral'"
                      variant="quiet"
                    >
                      {{ item.badge }}
                    </UiBadge>
                  </div>
                  <p v-if="item.subtitle" class="ui-list-subtitle">{{ item.subtitle }}</p>
                </div>
                <div v-if="$slots.meta || item.meta" class="ui-list-meta">
                  <slot name="meta" :item="item" :index="idx">{{ item.meta }}</slot>
                </div>
                <div v-if="$slots.trailing" class="ui-list-trailing">
                  <slot name="trailing" :item="item" :index="idx" />
                </div>
              </slot>
            </component>
          </li>
        </ul>
      </div>
    </template>
  </div>
</template>
