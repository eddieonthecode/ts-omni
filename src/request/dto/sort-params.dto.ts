import { IsString, IsIn } from 'class-validator';
import { SortParams } from '../sort-params.model.js';

/**
 * DTO class for validating sort parameters.
 * Implements the `SortParams` interface with class-validator decorators.
 *
 * @example
 * ```ts
 * import { validateObject } from "@e12e/ts-omni/validation";
 * import { SortParamsDto } from "@e12e/ts-omni/request/dto";
 *
 * const { success, data } = await validateObject(SortParamsDto, {
 *   field: "createdAt",
 *   order: "desc",
 * });
 * ```
 */
export class SortParamsDto implements SortParams {
  /** The field name to sort by. */
  @IsString()
  field!: string;

  /** The sort direction: "asc" or "desc". */
  @IsIn(['asc', 'desc'])
  order!: 'asc' | 'desc';
}
