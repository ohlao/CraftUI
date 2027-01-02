"use client";
import { useMemo, type CSSProperties, type ReactNode } from "react";
import { classes, UiBadge, UiEmptyState } from "../primitives/primitives.js";
import { UiSkeleton } from "../primitives/feedback.js";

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

export interface UiListProps<T extends UiListItem = UiListItem> {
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
  empty?: ReactNode;
  onItemClick?: (item: T, index: number) => void;
  renderLeading?: (item: T, index: number) => ReactNode;
  renderTrailing?: (item: T, index: number) => ReactNode;
  renderMeta?: (item: T, index: number) => ReactNode;
  renderItem?: (item: T, index: number) => ReactNode;
  className?: string;
}

export function UiList<T extends UiListItem = UiListItem>({
  items,
  variant = "stacked",
  density = "comfortable",
  container = "card",
  columns = "auto",
  interactive = false,
  activeId,
  loading = false,
  loadingRows = 4,
  label = "列表",
  emptyTitle = "暂无记录",
  emptyDescription = "",
  empty,
  onItemClick,
  renderLeading,
  renderTrailing,
  renderMeta,
  renderItem,
  className,
}: UiListProps<T>) {
  const groups = useMemo(() => {
    const hasGroup = items.some((it) => Boolean(it.group));
    if (!hasGroup) return [{ group: "", entries: items.map((item, idx) => ({ item, idx })) }];
    const map = new Map<string, Array<{ item: T; idx: number }>>();
    items.forEach((item, idx) => {
      const key = item.group ?? "";
      const bucket = map.get(key);
      if (bucket) bucket.push({ item, idx });
      else map.set(key, [{ item, idx }]);
    });
    return [...map.entries()].map(([group, entries]) => ({ group, entries }));
  }, [items]);

  const isClickable = interactive || Boolean(onItemClick);

  const renderRow = (item: T, idx: number) => {
    const isActive = activeId != null && activeId === item.id;
    const body = renderItem ? (
      renderItem(item, idx)
    ) : (
      <>
        {variant === "feed" ? (
          <span
            className="ui-list-feed-dot"
            data-tone={item.statusTone || "neutral"}
            aria-hidden="true"
          />
        ) : null}
        {renderLeading ? (
          <div className="ui-list-leading">{renderLeading(item, idx)}</div>
        ) : item.statusTone && variant !== "feed" ? (
          <span
            className="ui-list-status-dot"
            data-tone={item.statusTone}
            aria-hidden="true"
          />
        ) : null}
        <div className="ui-list-main">
          <div className="ui-list-head">
            {item.code ? <code className="ui-list-code">{item.code}</code> : null}
            <strong className="ui-list-title">{item.title}</strong>
            {item.badge ? (
              <UiBadge tone={item.badgeTone || "neutral"} variant="quiet">
                {item.badge}
              </UiBadge>
            ) : null}
          </div>
          {item.subtitle ? <p className="ui-list-subtitle">{item.subtitle}</p> : null}
        </div>
        {renderMeta || item.meta ? (
          <div className="ui-list-meta">
            {renderMeta ? renderMeta(item, idx) : item.meta}
          </div>
        ) : null}
        {renderTrailing ? (
          <div className="ui-list-trailing">{renderTrailing(item, idx)}</div>
        ) : null}
      </>
    );

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
      if (item.disabled || !onItemClick) return;
      const el = event.target as HTMLElement | null;
      if (el?.closest('button, a, input, select, textarea, [role="switch"], [role="checkbox"]')) {
        return;
      }
      onItemClick(item, idx);
    };

    const rowClass = "ui-list-item";
    const commonAttrs = {
      className: rowClass,
      "data-active": isActive ? "true" : undefined,
      "data-disabled": item.disabled ? "true" : undefined,
      "data-interactive": isClickable && !item.disabled ? "true" : undefined,
      onClick: onItemClick ? handleClick : undefined,
    };

    return (
      <li key={String(item.id)} className="ui-list-li">
        {item.href && !item.disabled ? (
          <a href={item.href} {...commonAttrs}>
            {body}
          </a>
        ) : (
          <div
            {...commonAttrs}
            role={isClickable && !item.disabled ? "button" : undefined}
            tabIndex={isClickable && !item.disabled ? 0 : undefined}
            onKeyDown={
              isClickable && !item.disabled && onItemClick
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onItemClick(item, idx);
                    }
                  }
                : undefined
            }
          >
            {body}
          </div>
        )}
      </li>
    );
  };

  if (loading && !items.length) {
    return (
      <div
        className={classes("ui-list", className)}
        data-variant={variant}
        data-density={density !== "comfortable" ? density : undefined}
        data-container={container !== "card" ? container : undefined}
        aria-label={label}
        aria-busy="true"
      >
        <UiSkeleton lines={loadingRows} />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div
        className={classes("ui-list", className)}
        data-variant={variant}
        data-container={container !== "card" ? container : undefined}
        aria-label={label}
      >
        {empty ?? (
          <UiEmptyState
            title={emptyTitle}
            description={emptyDescription}
            variant={container === "embedded" ? "inline" : "card"}
          />
        )}
      </div>
    );
  }

  const gridStyle =
    variant === "card-grid" && columns !== "auto"
      ? ({ "--ui-list-cols": String(columns) } as CSSProperties)
      : undefined;

  return (
    <div
      className={classes("ui-list", className)}
      data-variant={variant}
      data-density={density !== "comfortable" ? density : undefined}
      data-container={container !== "card" ? container : undefined}
      data-columns={variant === "card-grid" && columns !== "auto" ? String(columns) : undefined}
      aria-label={label}
      aria-busy={loading || undefined}
    >
      {groups.map((sec) => (
        <div key={sec.group || "__default"} className="ui-list-group">
          {sec.group ? <h4 className="ui-list-group-title">{sec.group}</h4> : null}
          <ul className="ui-list-items" style={gridStyle}>
            {sec.entries.map(({ item, idx }) => renderRow(item, idx))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export type UiCollectionViewMode = "table" | "list" | "grid";

export interface UiCollectionToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  matchedCount?: number;
  totalCount?: number;
  countUnit?: string;
  view?: UiCollectionViewMode;
  views?: ReadonlyArray<UiCollectionViewMode>;
  onViewChange?: (view: UiCollectionViewMode) => void;
  density?: UiListDensity;
  onDensityChange?: (density: UiListDensity) => void;
  variant?: "bar" | "embedded" | "minimal";
  filters?: ReactNode;
  actions?: ReactNode;
  label?: string;
  className?: string;
}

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

export function UiCollectionToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "搜索…",
  matchedCount,
  totalCount,
  countUnit = "条",
  view,
  views,
  onViewChange,
  density,
  onDensityChange,
  variant = "bar",
  filters,
  actions,
  label = "集合工具栏",
  className,
}: UiCollectionToolbarProps) {
  const showSearch = search !== undefined || Boolean(onSearchChange);
  const viewList = views && views.length > 1 ? views : undefined;

  return (
    <div
      className={classes("ui-collection-toolbar", className)}
      data-variant={variant !== "bar" ? variant : undefined}
      role="toolbar"
      aria-label={label}
    >
      <div className="ui-collection-toolbar-start">
        {showSearch ? (
          <input
            type="search"
            className="ui-input ui-collection-search"
            data-size="sm"
            value={search ?? ""}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            onChange={(event) => onSearchChange?.(event.target.value)}
          />
        ) : null}
        {filters ? <div className="ui-collection-filters">{filters}</div> : null}
      </div>
      <div className="ui-collection-toolbar-end">
        {matchedCount !== undefined ? (
          <span className="ui-collection-count" aria-live="polite">
            <strong>{matchedCount}</strong>
            {totalCount !== undefined ? ` / ${totalCount}` : ""} {countUnit}
          </span>
        ) : null}
        {density && onDensityChange ? (
          <div className="ui-collection-seg" role="group" aria-label="信息密度">
            {(["compact", "comfortable", "spacious"] as const).map((d) => (
              <button
                key={d}
                type="button"
                className="ui-collection-seg-btn"
                aria-pressed={density === d}
                onClick={() => onDensityChange(d)}
              >
                {DENSITY_LABELS[d]}
              </button>
            ))}
          </div>
        ) : null}
        {viewList && onViewChange ? (
          <div className="ui-collection-seg" role="group" aria-label="视图切换">
            {viewList.map((mode) => (
              <button
                key={mode}
                type="button"
                className="ui-collection-seg-btn"
                aria-pressed={view === mode}
                onClick={() => onViewChange(mode)}
              >
                {VIEW_LABELS[mode]}
              </button>
            ))}
          </div>
        ) : null}
        {actions ? <div className="ui-actions">{actions}</div> : null}
      </div>
    </div>
  );
}
