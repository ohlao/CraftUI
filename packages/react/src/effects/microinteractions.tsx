"use client";
import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { computeEdgeSnap, playTactileSound } from "@ai-design-system/effects";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

export type ActionFeedbackState = "idle" | "pending" | "progress" | "success" | "error";
export type ActionFeedbackVariant =
  | "send"
  | "download"
  | "toggle"
  | "hold"
  | "fab-extend"
  | "fab-snap";

export interface UiActionFeedbackButtonProps
  extends ComponentPropsWithoutRef<"button"> {
  state?: ActionFeedbackState;
  variant?: ActionFeedbackVariant;
  progress?: number;
  label?: string;
  pendingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  holdDurationMs?: number;
  edge?: "left" | "right";
  expanded?: boolean;
  sound?: boolean;
  onTrigger?: () => void;
  onConfirm?: () => void;
  onRetry?: () => void;
  onCancel?: () => void;
  onEdgeChange?: (edge: "left" | "right") => void;
}

export function UiActionFeedbackButton({
  state = "idle",
  variant = "download",
  progress = 0,
  label,
  pendingLabel,
  successLabel,
  errorLabel,
  disabled = false,
  holdDurationMs = 700,
  edge = "right",
  expanded = false,
  sound = false,
  onTrigger,
  onConfirm,
  onRetry,
  onCancel,
  onEdgeChange,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  style,
  className,
  ...rest
}: UiActionFeedbackButtonProps) {
  const [holding, setHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [holdConfirmed, setHoldConfirmed] = useState(false);
  const [currentEdge, setCurrentEdge] = useState<"left" | "right">(edge);
  const [draggingFab, setDraggingFab] = useState(false);
  const [fabOffset, setFabOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const holdRafRef = useRef(0);
  const holdStartRef = useRef(0);
  const fabRef = useRef<{ pointerId: number | null; startX: number; startY: number; moved: boolean }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    moved: false,
  });

  useEffect(() => {
    setCurrentEdge(edge);
  }, [edge]);

  const stopHold = (reset = true) => {
    if (holdRafRef.current) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = 0;
    }
    setHolding(false);
    if (reset) setHoldProgress(0);
  };

  useEffect(() => () => stopHold(false), []);

  const startHold = () => {
    if (variant !== "hold" || disabled || holdConfirmed) return;
    stopHold(true);
    setHolding(true);
    holdStartRef.current = performance.now();
    const dur = Math.max(120, holdDurationMs);
    const tick = (now: number) => {
      const pct = Math.min(100, ((now - holdStartRef.current) / dur) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        stopHold(false);
        setHoldConfirmed(true);
        if (sound) playTactileSound("success");
        onConfirm?.();
        onTrigger?.();
        return;
      }
      holdRafRef.current = requestAnimationFrame(tick);
    };
    holdRafRef.current = requestAnimationFrame(tick);
  };

  const effectiveState: ActionFeedbackState =
    variant === "hold" && state === "idle"
      ? holdConfirmed
        ? "success"
        : holding
          ? "progress"
          : "idle"
      : state;

  const clamped = Math.max(
    0,
    Math.min(100, Math.round(Number(variant === "hold" && holding ? holdProgress : progress) || 0)),
  );
  const dashOffset = Number((50.27 * (1 - clamped / 100)).toFixed(2));

  const currentLabel =
    effectiveState === "pending" || effectiveState === "progress"
      ? (pendingLabel ?? (variant === "hold" ? "继续按住…" : variant === "send" ? "发送中" : "下载中"))
      : effectiveState === "success"
        ? (successLabel ?? (variant === "hold" ? "已确认" : variant === "send" ? "已发送" : "已完成"))
        : effectiveState === "error"
          ? (errorLabel ?? "点击重试")
          : (label ??
            (variant === "hold"
              ? "长按确认"
              : variant === "fab-extend"
                ? "新建"
                : variant === "fab-snap"
                  ? "快捷入口"
                  : variant === "send"
                    ? "发送"
                    : variant === "toggle"
                      ? "播放"
                      : "下载"));

  const mergedStyle: CSSProperties | undefined =
    variant === "fab-snap" && draggingFab
      ? ({
          ...style,
          "--ui-fab-dx": `${fabOffset.dx.toFixed(1)}px`,
          "--ui-fab-dy": `${fabOffset.dy.toFixed(1)}px`,
        } as CSSProperties)
      : style;

  return (
    <button
      type="button"
      className={cx("ui-action-feedback", className)}
      data-state={effectiveState}
      data-variant={variant}
      data-holding={holding ? "true" : undefined}
      data-expanded={variant === "fab-extend" && expanded ? "true" : undefined}
      data-edge={variant === "fab-snap" ? currentEdge : undefined}
      data-dragging={draggingFab ? "true" : undefined}
      data-sound={sound ? "true" : undefined}
      disabled={disabled}
      aria-busy={effectiveState === "pending" || effectiveState === "progress" ? true : undefined}
      style={mergedStyle}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (disabled || e.button !== 0) return;
        if (variant === "hold") {
          if (holdConfirmed) {
            setHoldConfirmed(false);
            setHoldProgress(0);
            return;
          }
          startHold();
        } else if (variant === "fab-snap") {
          fabRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false };
        }
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (variant !== "fab-snap" || fabRef.current.pointerId !== e.pointerId) return;
        const dx = e.clientX - fabRef.current.startX;
        const dy = e.clientY - fabRef.current.startY;
        if (!fabRef.current.moved && Math.hypot(dx, dy) >= 6) {
          fabRef.current.moved = true;
          setDraggingFab(true);
          try {
            e.currentTarget.setPointerCapture?.(e.pointerId);
          } catch {
            // Ignore synthetic events.
          }
        }
        if (fabRef.current.moved) setFabOffset({ dx, dy });
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        if (variant === "hold") {
          if (holding) stopHold(true);
          return;
        }
        if (variant === "fab-snap" && fabRef.current.pointerId === e.pointerId) {
          const moved = fabRef.current.moved;
          fabRef.current.pointerId = null;
          setDraggingFab(false);
          setFabOffset({ dx: 0, dy: 0 });
          if (moved) {
            const box = e.currentTarget.parentElement?.getBoundingClientRect();
            const relX = box ? e.clientX - box.left : e.clientX;
            const width = box ? box.width : typeof window !== "undefined" ? window.innerWidth : 360;
            const nextEdge = computeEdgeSnap(relX, width);
            if (nextEdge !== currentEdge) {
              setCurrentEdge(nextEdge);
              if (sound) playTactileSound("snap");
              onEdgeChange?.(nextEdge);
            }
          }
        }
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        if (holding) stopHold(true);
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        if (holding) stopHold(true);
        fabRef.current.pointerId = null;
        setDraggingFab(false);
        setFabOffset({ dx: 0, dy: 0 });
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (variant === "hold" && (e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        onKeyUp?.(e);
        if (variant === "hold" && (e.key === " " || e.key === "Enter") && holding) {
          stopHold(true);
        }
      }}
      onClick={(e) => {
        onClick?.(e);
        if (disabled || variant === "hold") return;
        if (variant === "fab-snap") {
          if (fabRef.current.moved) {
            fabRef.current.moved = false;
            return;
          }
          const nextEdge = currentEdge === "right" ? "left" : "right";
          setCurrentEdge(nextEdge);
          if (sound) playTactileSound("snap");
          onEdgeChange?.(nextEdge);
          onTrigger?.();
          return;
        }
        if (sound) playTactileSound("tap");
        if (state === "error") onRetry?.();
        else if (state === "pending" || state === "progress") onCancel?.();
        else onTrigger?.();
      }}
      {...rest}
    >
      <span className="ui-action-feedback-icon" aria-hidden="true">
        {effectiveState === "progress" ? (
          <svg viewBox="0 0 22 22" width="16" height="16">
            <circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={2.4} />
            <circle
              cx="11"
              cy="11"
              r="8"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeDasharray="50.27"
              strokeDashoffset={dashOffset}
              transform="rotate(-90 11 11)"
            />
          </svg>
        ) : effectiveState === "pending" ? (
          <span className="ui-liquid-btn-spinner" />
        ) : effectiveState === "success" ? (
          <svg viewBox="0 0 16 16" width="15" height="15">
            <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : effectiveState === "error" ? (
          <svg viewBox="0 0 16 16" width="15" height="15">
            <path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5v3h-3" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : variant === "hold" ? (
          <svg viewBox="0 0 16 16" width="15" height="15">
            <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth={1.7} />
            <circle cx="8" cy="8" r="2" fill="currentColor" />
          </svg>
        ) : variant === "fab-extend" ? (
          <svg viewBox="0 0 16 16" width="15" height="15">
            <path d="M8 3.2v9.6M3.2 8h9.6" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" />
          </svg>
        ) : variant === "fab-snap" ? (
          <svg viewBox="0 0 16 16" width="15" height="15">
            <path d="M3.5 5.5h9M3.5 10.5h9M5.5 3.5 3.5 5.5l2 2M10.5 8.5l2 2-2 2" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : variant === "send" ? (
          <svg className="ui-send-plane" viewBox="0 0 16 16" width="15" height="15">
            <path d="M14 2 7 9m7-7-4.5 12-2.5-5-5-2.5L14 2Z" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : variant === "toggle" ? (
          <svg viewBox="0 0 16 16" width="15" height="15">
            <path d="M5 3.5 12.5 8 5 12.5V3.5Z" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" width="15" height="15">
            <path d="M8 2.5v7.5m0 0L4.8 6.8M8 10l3.2-3.2M3 13.5h10" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="ui-action-feedback-text">
        {currentLabel}
        {effectiveState === "progress" ? <small className="ui-tabular-nums"> {clamped}%</small> : null}
      </span>
    </button>
  );
}

export interface UiBookmarkToggleProps
  extends Omit<ComponentPropsWithoutRef<"button">, "onChange"> {
  active?: boolean;
  defaultActive?: boolean;
  onActiveChange?: (active: boolean) => void;
  icon?: "bookmark" | "heart" | "star";
  label?: string;
  count?: number;
}

export function UiBookmarkToggle({
  active: controlledActive,
  defaultActive = false,
  onActiveChange,
  icon = "bookmark",
  label = "收藏",
  count,
  disabled = false,
  className,
  onClick,
  ...rest
}: UiBookmarkToggleProps) {
  const [internalActive, setInternalActive] = useState(defaultActive);
  const isActive = controlledActive ?? internalActive;

  return (
    <button
      type="button"
      className={cx("ui-bookmark-toggle", className)}
      data-active={isActive ? "true" : "false"}
      data-icon={icon}
      aria-pressed={isActive}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (disabled) return;
        const next = !isActive;
        if (controlledActive === undefined) setInternalActive(next);
        onActiveChange?.(next);
      }}
      {...rest}
    >
      <span className="ui-bookmark-burst" aria-hidden="true">
        <i /><i /><i /><i /><i /><i />
      </span>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" className="ui-bookmark-svg">
        {icon === "heart" ? (
          <path
            d="M10 17.2s-6.5-4.1-6.5-8.9A3.8 3.8 0 0 1 10 5.6a3.8 3.8 0 0 1 6.5 2.7c0 4.8-6.5 8.9-6.5 8.9Z"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinejoin="round"
            fill={isActive ? "currentColor" : "none"}
          />
        ) : icon === "star" ? (
          <path
            d="M10 2.6 12.2 7l4.9.7-3.5 3.4.8 4.9L10 13.7 5.6 16l.8-4.9L2.9 7.7 7.8 7 10 2.6Z"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinejoin="round"
            fill={isActive ? "currentColor" : "none"}
          />
        ) : (
          <path
            d="M5.5 3.2h9a1 1 0 0 1 1 1v12.8l-5.5-3.4-5.5 3.4V4.2a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinejoin="round"
            fill={isActive ? "currentColor" : "none"}
          />
        )}
      </svg>
      <span className="ui-bookmark-label">{label}</span>
      {count !== undefined ? (
        <span className="ui-bookmark-count ui-tabular-nums">
          {isActive ? count + 1 : count}
        </span>
      ) : null}
    </button>
  );
}

export interface UiNotificationBellProps extends ComponentPropsWithoutRef<"button"> {
  count?: number;
  max?: number;
  label?: string;
  ringing?: boolean;
}

export function UiNotificationBell({
  count = 0,
  max = 99,
  label = "消息通知",
  ringing = false,
  className,
  ...rest
}: UiNotificationBellProps) {
  const prevCountRef = useRef(count);
  const [pulseKey, setPulseKey] = useState(false);

  useEffect(() => {
    if (count > prevCountRef.current) {
      setPulseKey(true);
      const id = setTimeout(() => setPulseKey(false), 650);
      prevCountRef.current = count;
      return () => clearTimeout(id);
    }
    prevCountRef.current = count;
  }, [count]);

  const badgeText = count <= 0 ? "" : count > max ? `${max}+` : String(count);

  return (
    <button
      type="button"
      className={cx("ui-notify-bell", className)}
      data-ringing={ringing || pulseKey ? "true" : undefined}
      aria-label={`${label}${count > 0 ? `，${count} 条未读` : ""}`}
      {...rest}
    >
      <svg className="ui-notify-bell-svg" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
        <path
          d="M10 3a4.5 4.5 0 0 0-4.5 4.5v3.1L4 13.2h12l-1.5-2.6V7.5A4.5 4.5 0 0 0 10 3Zm-1.8 11.8a2 2 0 0 0 3.6 0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {badgeText ? (
        <span className="ui-notify-bell-badge ui-tabular-nums" aria-live="polite">
          {badgeText}
        </span>
      ) : null}
    </button>
  );
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  note?: string;
}

export interface UiAnimatedChecklistProps extends Omit<ComponentPropsWithoutRef<"section">, "onChange"> {
  items?: ReadonlyArray<ChecklistItem>;
  defaultItems?: ReadonlyArray<ChecklistItem>;
  onItemsChange?: (items: ChecklistItem[]) => void;
  title?: string;
  showProgress?: boolean;
}

export function UiAnimatedChecklist({
  items: controlledItems,
  defaultItems = [],
  onItemsChange,
  title = "任务清单",
  showProgress = true,
  className,
  ...rest
}: UiAnimatedChecklistProps) {
  const [internalItems, setInternalItems] = useState<ChecklistItem[]>(() => [...defaultItems]);
  const list = controlledItems ?? internalItems;
  const doneCount = list.filter((item) => item.done).length;

  const toggleItem = (id: string) => {
    const next = list.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item,
    );
    if (controlledItems === undefined) setInternalItems(next);
    onItemsChange?.(next);
  };

  return (
    <section className={cx("ui-checklist", className)} aria-label={title} {...rest}>
      {title || showProgress ? (
        <header className="ui-checklist-head">
          <strong>{title}</strong>
          {showProgress ? (
            <span
              className="ui-badge ui-tabular-nums"
              data-tone={doneCount === list.length && list.length > 0 ? "success" : "neutral"}
            >
              {doneCount} / {list.length}
            </span>
          ) : null}
        </header>
      ) : null}
      <ul className="ui-checklist-list">
        {list.map((item) => (
          <li
            key={item.id}
            className="ui-checklist-row"
            data-done={item.done ? "true" : "false"}
          >
            <label className="ui-checklist-trigger">
              <input
                type="checkbox"
                className="ui-checklist-input"
                checked={item.done}
                onChange={() => toggleItem(item.id)}
              />
              <span className="ui-checklist-box" aria-hidden="true">
                <svg viewBox="0 0 14 14" width="12" height="12">
                  <path d="M2.5 7.2 5.6 10.2 11.5 3.8" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="ui-checklist-copy">
                <span className="ui-checklist-label">{item.label}</span>
                {item.note ? <small className="ui-checklist-note">{item.note}</small> : null}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface UiPaginationDotsProps extends Omit<ComponentPropsWithoutRef<"nav">, "onChange"> {
  total: number;
  active?: number;
  defaultActive?: number;
  onActiveChange?: (index: number) => void;
  label?: string;
}

export function UiPaginationDots({
  total,
  active: controlledActive,
  defaultActive = 0,
  onActiveChange,
  label = "分页指示器",
  className,
  onKeyDown,
  ...rest
}: UiPaginationDotsProps) {
  const [internalActive, setInternalActive] = useState(defaultActive);
  const current = controlledActive ?? internalActive;
  const safeTotal = Math.max(1, total);

  const select = (index: number) => {
    const next = Math.max(0, Math.min(safeTotal - 1, index));
    if (controlledActive === undefined) setInternalActive(next);
    onActiveChange?.(next);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    onKeyDown?.(e);
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      select(current - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      select(current + 1);
    }
  };

  return (
    <nav
      className={cx("ui-pagination-dots", className)}
      aria-label={label}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {Array.from({ length: safeTotal }, (_, idx) => (
        <button
          key={idx}
          type="button"
          className="ui-pagination-dot"
          data-active={current === idx ? "true" : "false"}
          aria-current={current === idx ? "true" : undefined}
          aria-label={`第 ${idx + 1} 页，共 ${safeTotal} 页`}
          onClick={() => select(idx)}
        />
      ))}
    </nav>
  );
}

export interface UiRippleSurfaceProps extends ComponentPropsWithoutRef<"div"> {
  disabled?: boolean;
  bouncy?: boolean;
}

export function UiRippleSurface({
  disabled = false,
  bouncy = false,
  className,
  children,
  onPointerDown,
  ...rest
}: UiRippleSurfaceProps) {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number; size: number }>>([]);
  const seqRef = useRef(0);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    onPointerDown?.(e);
    if (disabled) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.4;
    const id = ++seqRef.current;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setRipples((prev) => [...prev.slice(-2), { id, x, y, size }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 560);
  };

  return (
    <div
      className={cx("ui-ripple-surface", className)}
      data-bouncy={bouncy ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      onPointerDown={handlePointerDown}
      {...rest}
    >
      <span className="ui-ripple-layer" aria-hidden="true">
        {ripples.map((item) => (
          <span
            key={item.id}
            className="ui-ripple-ring"
            style={{ left: item.x, top: item.y, width: item.size, height: item.size }}
          />
        ))}
      </span>
      <span className="ui-ripple-content">{children}</span>
    </div>
  );
}
