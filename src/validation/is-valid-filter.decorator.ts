import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { FilterConfig, validateObjectFilter } from './object-filter.validator.js';

/**
 * A custom `class-validator` decorator that validates a filter object
 * against a `FilterConfig` configuration.
 *
 * This decorator wraps `validateObjectFilter` for use on DTO properties,
 * ensuring that user-provided filter objects only use allowed fields and operators.
 *
 * @param config - The filter validation configuration specifying allowed fields, operators, and limits.
 * @param validationOptions - Optional class-validator validation options.
 * @returns A property decorator function.
 *
 * @example
 * ```ts
 * import { IsNotEmpty } from "class-validator";
 * import { IsValidFilter } from "@e12e/ts-omni/validation";
 *
 * const userFilterConfig = {
 *   fields: {
 *     status: { operators: ["eq", "neq"] },
 *     name: { operators: ["contains", "startsWith"] },
 *     age: { operators: ["gt", "gte", "lt", "lte"] },
 *   },
 *   maxDepth: 3,
 *   maxConditions: 5,
 * };
 *
 * class UserQueryDto {
 *   @IsNotEmpty()
 *   \@IsValidFilter(userFilterConfig)
 *   filter: Record<string, any>;
 * }
 * ```
 */
export function IsValidFilter(
  config: FilterConfig,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isValidFilter',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [config],
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!value || typeof value !== 'object') {
            return true;
          }

          const [config] = args.constraints;
          const result = validateObjectFilter(value, config);
          return result.valid;
        },
        defaultMessage(args: ValidationArguments) {
          const [config] = args.constraints;
          const result = validateObjectFilter(args.value, config);
          return result.errors.join('; ');
        },
      },
    });
  };
}
