import {
  paginationState,
  filterRows as baseFilterRows,
  sortRows as baseSortRows,
  toggleSelection as baseToggleSelection,
  computeVirtualWindow,
  type PaginationState,
  type TableRowId,
  type TableSortState,
  type VirtualWindow,
} from "@ai-design-system/tokens/table-model";

export type ReactRowId = TableRowId;

export interface ReactDataColumn<T extends object = Record<string, unknown>> {
  key: (keyof T & string) | (string & {});
  label: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number | null | undefined;
  numeric?: boolean;
  pinned?: "left" | "right";
  width?: string | number;
  minWidth?: string | number;
  defaultHidden?: boolean;
  locked?: boolean;
  format?: (value: unknown, row: T) => string;
  render?: (value: unknown, row: T) => import("react").ReactNode;
}

export type ReactSortState = TableSortState;

export { paginationState, computeVirtualWindow, type PaginationState, type VirtualWindow };

export function filterRows<T extends object>(
  rows: readonly T[],
  columns: readonly ReactDataColumn<T>[],
  query: string,
): T[] {
  return baseFilterRows(rows, columns, query);
}

export function sortRows<T extends object>(
  rows: readonly T[],
  columns: readonly ReactDataColumn<T>[],
  sort: ReactSortState,
): T[] {
  return baseSortRows(rows, columns, sort);
}

export function toggleSelection(
  selected: readonly ReactRowId[],
  ids: readonly ReactRowId[],
  checked: boolean,
): ReactRowId[] {
  return baseToggleSelection(selected, ids, checked);
}
