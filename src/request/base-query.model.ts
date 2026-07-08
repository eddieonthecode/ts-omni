import { ObjectFilter } from "./object-filter.model.js";
import { SearchParams } from "./search-params.model.js";
import { SortParams } from "./sort-params.model.js";

/**
 * Base query interface for generic search, filter, and sort operations.
 * Extends this to create domain-specific query types.
 *
 * @template T - The type of entity being queried.
 *
 * @example
 * ```ts
 * interface User {
 *   id: number;
 *   name: string;
 *   email: string;
 *   status: "active" | "inactive";
 * }
 *
 * const query: BaseQuery<User> = {
 *   search: { keyword: "john", fields: ["name", "email"] },
 *   filter: { status: { eq: "active" } },
 *   sort: [{ field: "name", order: "asc" }],
 * };
 * ```
 */
export interface BaseQuery<T> {
  /** Search parameters for keyword-based filtering. */
  search?: SearchParams;

  /** Type-safe field-level filter with support for logical operators. */
  filter?: ObjectFilter<T>;

  /** Sort ordering specifications. */
  sort?: SortParams[];
}
