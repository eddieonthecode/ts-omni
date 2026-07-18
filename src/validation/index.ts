import { plainToInstance } from "class-transformer";
import { validate, validateSync, ValidationError } from "class-validator";

export * from "./match-regex.validator.js";
export * from "./match.validator.js";
export { validateObjectFilter } from "./object-filter.validator.js";
export type { FilterConfig, FilterFieldConfig, FilterValidationResult } from "./object-filter.validator.js";
export { IsValidFilter } from "./is-valid-filter.decorator.js";

/**
 * Validates a plain object against a class-validator decorated class.
 *
 * @template T - The type of the model to validate.
 * @param targetClass - The class constructor to use for validation.
 * @param body - The plain object to validate.
 * @returns A promise that resolves to an object indicating success or failure, containing either the validated data or field errors.
 * @example
 * ```ts
 * class LoginReqDTO {
 *   \@IsEmail()
 *   email: string;
 * }
 *
 * const { success, data, errors } = await validateObject(LoginReqDTO, { email: "invalid-email" });
 * if (!success) {
 *   console.log(errors);
 *    [
 *      {
 *          "field": "email",
 *          "errors": {
 *              "isEmail": "email must be an email",
 *              "isNotEmpty": "email should not be empty"
 *           }
 *      }
 *    ]
 * }
 * ```
 */
export async function validateObject<T extends object>(
  targetClass: new () => T,
  body: T,
  options?: { whitelist?: boolean; forbidNonWhitelisted?: boolean },
) {
  // Convert plain JS object to an instance of the DTO class
  const instance = plainToInstance(targetClass, body);

  // Validate the instance
  const result = await validate(instance, {
    whitelist: options?.whitelist ?? true,
    forbidNonWhitelisted: options?.forbidNonWhitelisted ?? true,
  });

  if (result.length > 0) {
    return { success: false, errors: mapValidationErrors(result) };
  }

  return { success: true, data: instance as T };
}

/**
 * Validates a plain object against a class-validator decorated class (synchronous version).
 *
 * @template T - The type of the model to validate.
 * @param targetClass - The class constructor to use for validation.
 * @param body - The plain object to validate.
 * @returns An object indicating success or failure, containing either the validated data or field errors.
 * @example
 * ```ts
 * class LoginReqDTO {
 *   \@IsEmail()
 *   email: string;
 * }
 *
 * const { success, data, errors } = validateObjectSync(LoginReqDTO, { email: "invalid-email" });
 * if (!success) {
 *   console.log(errors);
 * }
 * ```
 */
export function validateObjectSync<T extends object>(
  targetClass: new () => T,
  body: T,
  options?: { whitelist?: boolean; forbidNonWhitelisted?: boolean },
) {
  const instance = plainToInstance(targetClass, body);

  const result = validateSync(instance, {
    whitelist: options?.whitelist ?? true,
    forbidNonWhitelisted: options?.forbidNonWhitelisted ?? true,
  });

  if (result.length > 0) {
    return { success: false, errors: mapValidationErrors(result) };
  }

  return { success: true, data: instance as T };
}

/**
 * Converts an array of `ValidationError` from `class-validator` into a
 * standardized field-error format with snake_case constraint codes.
 *
 * @param errors - The raw validation errors from `class-validator`.
 * @returns An array of objects containing the field name and its error messages.
 *
 * @example
 * ```ts
 * import { validate } from "class-validator";
 * import { mapValidationErrors } from "@e12e/ts-omni/validation";
 *
 * const errors = await validate(instance);
 * const result = mapValidationErrors(errors);
 * // [
 * //   {
 * //     field: "email",
 * //     errors: {
 * //       is_email: "email must be an email",
 * //       is_not_empty: "email should not be empty"
 * //     }
 * //   }
 * // ]
 * ```
 */
export function mapValidationErrors(errors: ValidationError[]) {
  return errors.map((err) => {
    const parsedErrorCodes: { [key: string]: string } = {};
    const errorCodes = err.constraints || {};

    Object.keys(errorCodes).forEach((code) => {
      parsedErrorCodes[toSnakeCase(code)] = errorCodes[code];
    });

    return {
      field: err.property,
      errors: parsedErrorCodes,
    };
  });
}

/**
 * Converts a camelCase or PascalCase string to snake_case.
 *
 * @param code - The string to convert.
 * @returns The snake_case version of the input string.
 *
 * @example
 * ```ts
 * toSnakeCase("isEmail");       // "is_email"
 * toSnakeCase("minLength");     // "min_length"
 * toSnakeCase("IS_NOT_EMPTY"); // "is_not_empty"
 * ```
 */
export function toSnakeCase(code: string): string {
  return code.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
}
