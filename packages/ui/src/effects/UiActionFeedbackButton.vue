<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { computeEdgeSnap, playTactileSound } from "@ai-design-system/effects";

export type ActionFeedbackState = "idle" | "pending" | "progress" | "success" | "error";
export type ActionFeedbackVariant =
  | "send"
  | "download"
  | "toggle"
  | "hold"
  | "fab-extend"
  | "fab-snap";

const props = withDefaults(
  defineProps<{
    state?: ActionFeedbackState;
    variant?: ActionFeedbackVariant;
    progress?: number;
    label?: string;
    pendingLabel?: string;
    successLabel?: string;
    errorLabel?: string;
    disabled?: boolean;
    holdDurationMs?: number;
    edge?: "left" | "right";
    expanded?: boolean;
    sound?: boolean;
  }>(),
  {
    state: "idle",
    variant: "download",
    progress: 0,
    disabled: false,
    holdDurationMs: 700,
    edge: "right",
    expanded: false,
    sound: false,
  },
);

const emit = defineEmits<{
  trigger: [];
  confirm: [];
  retry: [];
  cancel: [];
  edgeChange: [edge: "left" | "right"];
}>();

const holding = ref(false);
const holdProgress = ref(0);
const holdConfirmed = ref(false);
const currentEdge = ref<"left" | "right">(props.edge);
const draggingFab = ref(false);
const fabDx = ref(0);
const fabDy = ref(0);
let holdRaf = 0;
let holdStart = 0;
let fabPointerId: number | null = null;
let fabStartX = 0;
let fabStartY = 0;
let fabMoved = false;

const effectiveState = computed<ActionFeedbackState>(() => {
  if (props.variant === "hold" && props.state === "idle") {
    if (holdConfirmed.value) return "success";
    if (holding.value) return "progress";
  }
  return props.state;
});

const clampedProgress = computed(() => {
  const raw = props.variant === "hold" && holding.value ? holdProgress.value : props.progress;
  return Math.max(0, Math.min(100, Math.round(Number(raw) || 0)));
});
const dashOffset = computed(() =>
  Number((50.27 * (1 - clampedProgress.value / 100)).toFixed(2)),
);

const currentLabel = computed(() => {
  const st = effectiveState.value;
  if (st === "pending" || st === "progress") {
    return (
      props.pendingLabel ??
      (props.variant === "hold" ? "继续按住…" : props.variant === "send" ? "发送中" : "下载中")
    );
  }
  if (st === "success") {
    return (
      props.successLabel ??
      (props.variant === "hold" ? "已确认" : props.variant === "send" ? "已发送" : "已完成")
    );
  }
  if (st === "error") {
    return props.errorLabel ?? "点击重试";
  }
  return (
    props.label ??
    (props.variant === "hold"
      ? "长按确认"
      : props.variant === "fab-extend"
        ? "新建"
        : props.variant === "fab-snap"
          ? "快捷入口"
          : props.variant === "send"
            ? "发送"
            : props.variant === "toggle"
              ? "播放"
              : "下载")
  );
});

function stopHold(resetProgress = true) {
  if (holdRaf) {
    cancelAnimationFrame(holdRaf);
    holdRaf = 0;
  }
  holding.value = false;
  if (resetProgress) holdProgress.value = 0;
}

function startHold() {
  if (props.variant !== "hold" || props.disabled || holdConfirmed.value) return;
  stopHold(true);
  holding.value = true;
  holdStart = performance.now();
  const dur = Math.max(120, props.holdDurationMs);
  const step = (now: number) => {
    const pct = Math.min(100, ((now - holdStart) / dur) * 100);
    holdProgress.value = pct;
    if (pct >= 100) {
      stopHold(false);
      holdConfirmed.value = true;
      if (props.sound) playTactileSound("success");
      emit("confirm");
      emit("trigger");
      return;
    }
    holdRaf = requestAnimationFrame(step);
  };
  holdRaf = requestAnimationFrame(step);
}

function onPointerDown(event: PointerEvent) {
  if (props.disabled || event.button !== 0) return;
  if (props.variant === "hold") {
    if (holdConfirmed.value) {
      holdConfirmed.value = false;
      holdProgress.value = 0;
      return;
    }
    startHold();
    return;
  }
  if (props.variant === "fab-snap") {
    fabPointerId = event.pointerId;
    fabStartX = event.clientX;
    fabStartY = event.clientY;
    fabMoved = false;
  }
}

function onPointerMove(event: PointerEvent) {
  if (props.variant !== "fab-snap" || fabPointerId === null || event.pointerId !== fabPointerId) return;
  const dx = event.clientX - fabStartX;
  const dy = event.clientY - fabStartY;
  if (!fabMoved && Math.hypot(dx, dy) >= 6) {
    fabMoved = true;
    draggingFab.value = true;
    try {
      (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
    } catch {
      // Ignore synthetic events.
    }
  }
  if (fabMoved) {
    fabDx.value = dx;
    fabDy.value = dy;
  }
}

function onPointerUp(event: PointerEvent) {
  if (props.variant === "hold") {
    if (holding.value) stopHold(true);
    return;
  }
  if (props.variant === "fab-snap" && fabPointerId === event.pointerId) {
    const moved = fabMoved;
    fabPointerId = null;
    draggingFab.value = false;
    fabDx.value = 0;
    fabDy.value = 0;
    if (moved) {
      const parent = (event.currentTarget as HTMLElement | null)?.parentElement;
      const box = parent?.getBoundingClientRect();
      const relX = box ? event.clientX - box.left : event.clientX;
      const width = box ? box.width : typeof window !== "undefined" ? window.innerWidth : 360;
      const nextEdge = computeEdgeSnap(relX, width);
      if (nextEdge !== currentEdge.value) {
        currentEdge.value = nextEdge;
        if (props.sound) playTactileSound("snap");
        emit("edgeChange", nextEdge);
      }
    }
  }
}

function onPointerCancel() {
  if (holding.value) stopHold(true);
  fabPointerId = null;
  draggingFab.value = false;
  fabDx.value = 0;
  fabDy.value = 0;
}

function onKeydown(event: KeyboardEvent) {
  if (props.variant === "hold" && (event.key === " " || event.key === "Enter") && !event.repeat) {
    event.preventDefault();
    startHold();
  }
}

function onKeyup(event: KeyboardEvent) {
  if (props.variant === "hold" && (event.key === " " || event.key === "Enter") && holding.value) {
    stopHold(true);
  }
}

function handleClick() {
  if (props.disabled) return;
  if (props.variant === "hold") return;
  if (props.variant === "fab-snap") {
    if (fabMoved) {
      fabMoved = false;
      return;
    }
    const nextEdge = currentEdge.value === "right" ? "left" : "right";
    currentEdge.value = nextEdge;
    if (props.sound) playTactileSound("snap");
    emit("edgeChange", nextEdge);
    emit("trigger");
    return;
  }
  if (props.sound) playTactileSound("tap");
  if (props.state === "error") emit("retry");
  else if (props.state === "pending" || props.state === "progress") emit("cancel");
  else emit("trigger");
}

onBeforeUnmount(() => stopHold(false));
</script>

<template>
  <button
    type="button"
    class="ui-action-feedback"
    :data-state="effectiveState"
    :data-variant="variant"
    :data-holding="holding ? 'true' : undefined"
    :data-expanded="variant === 'fab-extend' && expanded ? 'true' : undefined"
    :data-edge="variant === 'fab-snap' ? currentEdge : undefined"
    :data-dragging="draggingFab ? 'true' : undefined"
    :data-sound="sound ? 'true' : undefined"
    :disabled="disabled"
    :aria-busy="effectiveState === 'pending' || effectiveState === 'progress' ? 'true' : undefined"
    :style="
      variant === 'fab-snap' && draggingFab
        ? { '--ui-fab-dx': `${fabDx.toFixed(1)}px`, '--ui-fab-dy': `${fabDy.toFixed(1)}px` }
        : undefined
    "
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointerleave="onPointerCancel"
    @pointercancel="onPointerCancel"
    @keydown="onKeydown"
    @keyup="onKeyup"
    @click="handleClick"
  >
    <span class="ui-action-feedback-icon" aria-hidden="true">
      <svg v-if="effectiveState === 'progress'" viewBox="0 0 22 22" width="16" height="16">
        <circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="2.4" />
        <circle
          cx="11"
          cy="11"
          r="8"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          :stroke-dasharray="50.27"
          :stroke-dashoffset="dashOffset"
          transform="rotate(-90 11 11)"
        />
      </svg>
      <span v-else-if="effectiveState === 'pending'" class="ui-liquid-btn-spinner" />
      <svg v-else-if="effectiveState === 'success'" viewBox="0 0 16 16" width="15" height="15">
        <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else-if="effectiveState === 'error'" viewBox="0 0 16 16" width="15" height="15">
        <path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else-if="variant === 'hold'" viewBox="0 0 16 16" width="15" height="15">
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7" />
        <circle cx="8" cy="8" r="2" fill="currentColor" />
      </svg>
      <svg v-else-if="variant === 'fab-extend'" viewBox="0 0 16 16" width="15" height="15">
        <path d="M8 3.2v9.6M3.2 8h9.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
      </svg>
      <svg v-else-if="variant === 'fab-snap'" viewBox="0 0 16 16" width="15" height="15">
        <path d="M3.5 5.5h9M3.5 10.5h9M5.5 3.5 3.5 5.5l2 2M10.5 8.5l2 2-2 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else-if="variant === 'send'" class="ui-send-plane" viewBox="0 0 16 16" width="15" height="15">
        <path d="M14 2 7 9m7-7-4.5 12-2.5-5-5-2.5L14 2Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else-if="variant === 'toggle'" viewBox="0 0 16 16" width="15" height="15">
        <path d="M5 3.5 12.5 8 5 12.5V3.5Z" fill="currentColor" />
      </svg>
      <svg v-else viewBox="0 0 16 16" width="15" height="15">
        <path d="M8 2.5v7.5m0 0L4.8 6.8M8 10l3.2-3.2M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
    <span class="ui-action-feedback-text">
      {{ currentLabel }}
      <small v-if="effectiveState === 'progress'" class="ui-tabular-nums"> {{ clampedProgress }}%</small>
    </span>
  </button>
</template>
