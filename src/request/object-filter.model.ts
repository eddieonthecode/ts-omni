/**
 * Operators for single-value comparisons.
 *
 * - `eq`, `neq`: equality / inequality
 * - `gt`, `gte`, `lt`, `lte`: numeric comparisons
 * - `contains`, `notContains`: substring matching
 * - `startsWith`, `endsWith`: prefix/suffix matching
 * - `matches`: regex matching
 * - `isNull`, `isNotNull`: null checks
 * - `isEmpty`, `isNotEmpty`: empty checks
 */
export type SingleValueOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'contains'
  | 'notContains'
  | 'startsWith'
  | 'endsWith'
  | 'matches'
  | 'isNull'
  | 'isNotNull'
  | 'isEmpty'
  | 'isNotEmpty';

/**
 * Operators for range-based comparisons.
 *
 * - `between`: value is within the specified range (inclusive)
 * - `notBetween`: value is outside the specified range
 */
export type RangeOperator = 'between' | 'notBetween';

/**
 * Operators for list-based comparisons.
 *
 * - `in`: value is in the list
 * - `notIn`: value is not in the list
 * - `hasAny`: collection has any of the specified values
 * - `hasAll`: collection has all of the specified values
 * - `hasNone`: collection has none of the specified values
 */
export type ListOperator =
  | 'in'
  | 'notIn'
  | 'hasAny'
  | 'hasAll'
  | 'hasNone';

type SingleValueFilter<T, K extends keyof T> = {
  [O in SingleValueOperator]?: T[K];
};

type RangeFilter<T, K extends keyof T> = {
  [O in RangeOperator]?: [T[K], T[K]];
};

type ListValueFilter<T, K extends keyof T> = {
  [O in ListOperator]?: T[K][];
};

/**
 * A type-safe filter for a single field of type T.
 * Supports single value, range, and list operators.
 *
 * @template T - The entity type.
 * @template K - The key of the field to filter.
 */
export type FieldFilter<T, K extends keyof T> =
  | SingleValueFilter<T, K>
  | RangeFilter<T, K>
  | ListValueFilter<T, K>;

/**
 * A type-safe filter object for querying entities of type T.
 * Supports AND/OR logical operators for composing complex filters.
 *
 * @template T - The entity type being filtered.
 *
 * @example
 * ```ts
 * interface User {
 *   id: number;
 *   name: string;
 *   email: string;
 *   status: "active" | "inactive";
 *   age: number;
 * }
 *
 * const filter: ObjectFilter<User> = {
 *   status: { eq: "active" },
 *   name: { contains: "john" },
 *   age: { gte: 18 },
 *   OR: [
 *     { name: { startsWith: "J" } },
 *     { name: { startsWith: "j" } },
 *   ],
 * };
 * ```
 */
export type ObjectFilter<T> = {
  [K in keyof T]?: FieldFilter<T, K>;
} & {
  AND?: ObjectFilter<T>[];
  OR?: ObjectFilter<T>[];
};
