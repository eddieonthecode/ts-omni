import { BaseQuery } from "./base-query.model.js";

/** Default page size when no limit is specified. */
export const DEFAULT_PAGE_SIZE = 20;

/** Maximum allowed page size to prevent excessive data retrieval. */
export const MAX_PAGE_SIZE = 100;

/**
 * Paginated query interface extending `BaseQuery` with pagination metadata.
 *
 * @template T - The type of entity being queried.
 *
 * @example
 * ```ts
 * const query: PaginatedQuery<User> = {
 *   page: 1,
 *   limit: 20,
 *   search: { keyword: "john" },
 *   sort: [{ field: "name", order: "asc" }],
 * };
 * ```
 */
export interface PaginatedQuery<T> extends BaseQuery<T> {
  /** Current page number (1-indexed). */
  page: number;

  /** Number of items per page (capped at maxPageSize). */
  limit?: number;

  /** Whether to include total count in the response. */
  count?: boolean;
}

/**
 * Options for customizing pagination behavior.
 */
export interface PaginationOptions {
  /** Default page size when no limit is specified. */
  defaultPageSize?: number;
  /** Maximum allowed page size. */
  maxPageSize?: number;
}

/**
 * Resolves the effective page size from a paginated query,
 * applying default and maximum limits.
 *
 * @param query - The paginated query object.
 * @param options - Optional configuration for default and max page sizes.
 * @returns The resolved page size (between 1 and maxPageSize).
 *
 * @example
 * ```ts
 * import { resolvePageSize } from "@e12e/ts-omni/request";
 *
 * resolvePageSize({ page: 1, limit: 50 });
 * // → 50
 *
 * resolvePageSize({ page: 1, limit: 200 });
 * // → 100 (capped at MAX_PAGE_SIZE)
 *
 * resolvePageSize({ page: 1 });
 * // → 20 (DEFAULT_PAGE_SIZE)
 *
 * resolvePageSize({ page: 1, limit: 200 }, { maxPageSize: 50 });
 * // → 50
 * ```
 */
export function resolvePageSize(
  query: PaginatedQuery<any>,
  options: PaginationOptions = {},
): number {
  const {
    defaultPageSize = DEFAULT_PAGE_SIZE,
    maxPageSize = MAX_PAGE_SIZE,
  } = options;

  const limit = query.limit ?? defaultPageSize;
  return Math.min(limit, maxPageSize);
}
