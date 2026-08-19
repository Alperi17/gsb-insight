import type { SearchParamRecord } from "@/lib/modules/query";
import { firstParam } from "@/lib/modules/query";

export type SortOrder = "asc" | "desc";
export type SortState = { sort: string; order: SortOrder };

export function parseSort(
  params: SearchParamRecord,
  allowedKeys: readonly string[],
): SortState {
  const requestedKey = firstParam(params.sort);
  return {
    sort: allowedKeys.includes(requestedKey) ? requestedKey : "",
    order: firstParam(params.order) === "desc" ? "desc" : "asc",
  };
}

export function compareValues(
  left: string | number | Date | null | undefined,
  right: string | number | Date | null | undefined,
) {
  if (left == null && right == null) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  if (left instanceof Date && right instanceof Date) return left.getTime() - right.getTime();
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left).localeCompare(String(right), "tr", { sensitivity: "base" });
}

export function sortRows<T>(
  rows: T[],
  selector: (row: T) => string | number | Date | null | undefined,
  order: SortOrder,
) {
  const direction = order === "asc" ? 1 : -1;
  return [...rows].sort((left, right) => {
    const leftValue = selector(left);
    const rightValue = selector(right);
    if (leftValue == null && rightValue == null) return 0;
    if (leftValue == null) return 1;
    if (rightValue == null) return -1;
    return compareValues(leftValue, rightValue) * direction;
  });
}
