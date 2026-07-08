import { ClassTransformOptions, plainToInstance } from "class-transformer";

/**
 * Transforms a plain JavaScript object into an instance of a DTO class
 * using `class-transformer`'s `plainToInstance` with sensible defaults.
 *
 * This function is useful for converting raw request data into validated
 * DTO instances while automatically excluding non-exposed properties.
 *
 * **Default options:**
 * - `excludeExtraneousValues: true` — Only properties decorated with `@Expose()` are included
 * - `enableImplicitConversion: true` — Allows automatic type coercion (e.g., string to number)
 *
 * @template T - The type of the DTO class to transform into.
 * @param dto - The DTO class constructor to instantiate.
 * @param data - The raw data to transform (typically a plain object).
 * @param options - Optional override options passed to `plainToInstance`.
 * @returns The transformed DTO instance.
 *
 * @example
 * ```ts
 * import { transformObject } from "@e12e/ts-omni/util";
 * import { Expose } from "class-transformer";
 *
 * class UserResponseDto {
 *   @Expose()
 *   id: number;
 *
 *   @Expose()
 *   fullName: string;
 * }
 *
 * const raw = { id: 1, fullName: "John Doe", password: "secret" };
 * const sanitized = transformObject(UserResponseDto, raw);
 * // { id: 1, fullName: "John Doe" }  ← "password" is excluded
 * ```
 */
export function transformObject<T>(
  dto: new () => T,
  data: unknown,
  options?: ClassTransformOptions,
): T {
  return plainToInstance(dto, data, {
    excludeExtraneousValues: true,
    enableImplicitConversion: true,
    ...options,
  });
}
