/**
 * Search parameters for keyword-based filtering on specific fields.
 *
 * @example
 * ```ts
 * const search: SearchParams = {
 *   keyword: "john",
 *   fields: ["name", "email"],
 *   useAccent: false,
 * };
 * ```
 */
export interface SearchParams {
  /** The search keyword to filter by. */
  keyword?: string;

  /** The list of field names to search against. */
  fields?: string[];

  /** Whether to perform accent-insensitive search (e.g., "e" matches "é"). */
  useAccent?: boolean;
}
