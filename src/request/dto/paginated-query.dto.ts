import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, Min, ValidateNested, IsBoolean } from 'class-validator';
import { PaginatedQuery } from '../paginated-query.model.js';
import { ObjectFilter } from '../object-filter.model.js';
import { SearchParamsDto } from './search-params.dto.js';
import { SortParamsDto } from './sort-params.dto.js';

/**
 * DTO class for validating paginated query parameters.
 * Implements the `PaginatedQuery` interface with nested DTO validation.
 *
 * @template T - The type of entity being queried.
 *
 * @example
 * ```ts
 * import { validateObject } from "@e12e/ts-omni/validation";
 * import { PaginatedQueryDto } from "@e12e/ts-omni/request/dto";
 *
 * const { success, data } = await validateObject(PaginatedQueryDto, {
 *   page: 1,
 *   limit: 20,
 *   search: { keyword: "john", fields: ["name"] },
 *   sort: [{ field: "name", order: "asc" }],
 * });
 * ```
 */
export class PaginatedQueryDto<T> implements PaginatedQuery<T> {
  /** Current page number (1-indexed). */
  @IsInt()
  @Min(1)
  page!: number;

  /** Number of items per page. */
  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;

  /** Whether to include total count in the response. */
  @IsOptional()
  @IsBoolean()
  count?: boolean;

  /** Search parameters for keyword-based filtering. */
  @IsOptional()
  @ValidateNested()
  @Type(() => SearchParamsDto)
  search?: SearchParamsDto;

  /** Sort ordering specifications. */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SortParamsDto)
  sort?: SortParamsDto[];

  /** Type-safe field-level filter. */
  filter?: ObjectFilter<T>;
}
