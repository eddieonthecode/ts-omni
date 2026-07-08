/**
 * Sort ordering specification for a single field.
 *
 * @example
 * ```ts
 * const sort: SortParams = { field: "createdAt", order: "desc" };
 * ```
 */
export interface SortParams {
  /** The field name to sort by. */
  field: string;

  /** The sort direction: ascending or descending. */
  order: 'asc' | 'desc';
}

/**
 * Appends a tiebreak sort field to ensure deterministic ordering
 * when the primary sort field has duplicate values.
 *
 * @param sorts - The existing sort parameters array.
 * @param tiebreakField - The field to use as tiebreak (defaults to "id").
 * @returns A new array with the tiebreak field appended.
 *
 * @example
 * ```ts
 * import { withTiebreak } from "@e12e/ts-omni/request";
 *
 * const sorts = [{ field: "name", order: "asc" }];
 * const withTie = withTiebreak(sorts);
 * // [{ field: "name", order: "asc" }, { field: "id", order: "asc" }]
 *
 * const withCustomTie = withTiebreak(sorts, "createdAt");
 * // [{ field: "name", order: "asc" }, { field: "createdAt", order: "asc" }]
 * ```
 */
export function withTiebreak(sorts: SortParams[], tiebreakField = 'id'): SortParams[] {
  return [
    ...sorts,
    { field: tiebreakField, order: 'asc' },
  ];
}
