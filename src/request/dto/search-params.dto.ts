import { IsOptional, IsString, IsArray, IsBoolean } from 'class-validator';
import { SearchParams } from '../search-params.model.js';

/**
 * DTO class for validating search parameters.
 * Implements the `SearchParams` interface with class-validator decorators.
 *
 * @example
 * ```ts
 * import { validateObject } from "@e12e/ts-omni/validation";
 * import { SearchParamsDto } from "@e12e/ts-omni/request/dto";
 *
 * const { success, data } = await validateObject(SearchParamsDto, {
 *   keyword: "john",
 *   fields: ["name", "email"],
 *   useAccent: false,
 * });
 * ```
 */
export class SearchParamsDto implements SearchParams {
  /** The search keyword to filter by. */
  @IsOptional()
  @IsString()
  keyword?: string;

  /** The list of field names to search against. */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fields?: string[];

  /** Whether to perform accent-insensitive search. */
  @IsOptional()
  @IsBoolean()
  useAccent?: boolean;
}
