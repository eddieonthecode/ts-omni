/**
 * Standardized paginated response shape for list endpoints.
 *
 * @template T - The type of items in the response.
 *
 * @example
 * ```ts
 * const response: PaginatedResponse<User> = {
 *   items: [{ id: 1, name: "John" }, { id: 2, name: "Jane" }],
 *   page: 1,
 *   limit: 20,
 *   total: 150,
 * };
 * ```
 */
export interface PaginatedResponse<T> {
  /** Array of items for the current page. */
  items: T[];
  /** Current page number (1-indexed). */
  page: number;
  /** Number of items per page. */
  limit: number;
  /** Total number of items across all pages. */
  total: number;
}
