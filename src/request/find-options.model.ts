/**
 * Primitive types that are not considered relations.
 */
type Primitive = string | number | boolean | symbol | null | undefined | bigint;

/**
 * Checks if a type represents a relation (object) rather than a primitive or function.
 *
 * @template T - The type to check.
 * @returns `true` if T is an object (potential relation), `false` otherwise.
 */
/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
type IsRelation<T> = T extends (...args: any[]) => any
  ? false
  : T extends Primitive | Date
    ? false
    : T extends object
      ? true
      : false;

/**
 * Extracts only the keys whose values are relations (objects).
 *
 * @template T - The entity type to extract relation keys from.
 * @returns A union of keys whose values are relation types.
 */
type RelationKeys<T> = {
  [K in keyof T]: IsRelation<T[K]> extends true ? K : never;
}[keyof T];

/**
 * Extracts only the relation (object) properties from a type T.
 * Excludes primitives, dates, arrays, and functions.
 *
 * @template T - The entity type to extract relations from.
 *
 * @example
 * ```ts
 * interface User {
 *   id: number;
 *   name: string;
 *   posts: Post[];
 *   profile: Profile;
 * }
 *
 * type UserRelations = RelationsOnly<User>;
 * // { posts: Post[]; profile: Profile }
 * ```
 */
export type RelationsOnly<T> = Pick<T, RelationKeys<T>>;

/**
 * Extracts the element type from an array type.
 *
 * @template T - The array type to extract element from.
 * @returns The element type if T is an array, otherwise T itself.
 */
type ElementType<T> = T extends (infer E)[] ? E : T;

/**
 * Options for relation loading in ORM queries.
 *
 * @example
 * ```ts
 * const joinOpts: JoinOptions = {
 *   join: "left",
 *   withDeleted: false,
 * };
 * ```
 */
export type JoinOptions = {
  /** Join type: "left" for LEFT JOIN, "inner" for INNER JOIN. */
  join?: "left" | "inner";
  /** Whether to include soft-deleted records. */
  withDeleted?: boolean;
};

/**
 * Type-safe nested relation configuration for ORM queries.
 * Allows specifying which relations to load and their join options.
 *
 * @template T - The entity type to configure relations for.
 *
 * @example
 * ```ts
 * const relations: NestedRelations<User> = {
 *   posts: {
 *     join: "left",
 *     relations: {
 *       comments: { join: "inner" },
 *     },
 *   },
 * };
 * ```
 */
export type NestedRelations<T> = {
  [K in keyof T]?: JoinOptions & {
    relations?: NestedRelations<ElementType<T[K]>>;
  };
};

/**
 * Type-safe find options for ORM queries (compatible with TypeORM, MikroORM, etc.).
 * Supports nested relation loading with join options.
 *
 * @template T - The entity type to query.
 *
 * @example
 * ```ts
 * const options: FindOptions<User> = {
 *   relations: {
 *     posts: {
 *       join: "left",
 *       relations: {
 *         comments: { join: "inner" },
 *       },
 *     },
 *   },
 *   withDeleted: false,
 * };
 * ```
 */
export interface FindOptions<T> {
  /** Relations to load, either as a nested config array or flat array of keys. */
  relations?: NestedRelations<RelationsOnly<T>> | RelationKeys<T>[];

  /** Whether to include soft-deleted records. */
  withDeleted?: boolean;

  /** Whether to include only soft-deleted records. */
  onlyDeleted?: boolean;
}

/**
 * Extended find options for single-entity lookups by ID.
 * Adds a `throwNotFound` option for automatic 404 handling.
 *
 * @template T - The entity type to query.
 *
 * @example
 * ```ts
 * const options: FindByIdOptions<User> = {
 *   relations: ["posts"],
 *   throwNotFound: true,
 * };
 *
 * const user = await userRepository.findOneOrFail(userId, options);
 * // Throws NotFoundException if user not found
 * ```
 */
export interface FindByIdOptions<T> extends FindOptions<T> {
  /** Whether to throw a NotFoundException if the entity is not found. */
  throwNotFound?: boolean;
}
