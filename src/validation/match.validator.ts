import {
  buildMessage,
  ValidateBy,
  ValidationArguments,
  ValidationOptions,
} from "class-validator";

/**
 * A custom `class-validator` decorator that validates that a property's value
 * matches the value of another property in the same object.
 *
 * Commonly used for password confirmation fields.
 *
 * @param field - The name of the other property to compare against.
 * @param code - Optional custom error code for the validation constraint.
 * @param validationOptions - Optional class-validator validation options.
 * @returns A property decorator function.
 *
 * @example
 * ```ts
 * import { IsString, MinLength } from "class-validator";
 * import { Match } from "@e12e/ts-omni/validation";
 *
 * class RegisterDTO {
 *   @IsString()
 *   @MinLength(6)
 *   password: string;
 *
 *   \@Match("password")
 *   confirmPassword: string;
 * }
 * ```
 */
export function Match(
  field: string,
  code?: string,
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return ValidateBy(
    {
      name: code ?? "match",
      constraints: [field],
      validator: {
        validate: (value: string, args: ValidationArguments): boolean => {
          const relatedValue = (args.object as Record<string, unknown>)[field];
          return value === relatedValue;
        },
        defaultMessage: buildMessage(
          (eachPrefix) => `${eachPrefix} $property must match $constraint1`,
          validationOptions,
        ),
      },
    },
    validationOptions,
  );
}

/**
 * A custom `class-validator` decorator that validates that a property's value
 * does NOT match the value of another property in the same object.
 *
 * Commonly used to ensure a new email differs from the old one.
 *
 * @param field - The name of the other property to compare against.
 * @param code - Optional custom error code for the validation constraint.
 * @param validationOptions - Optional class-validator validation options.
 * @returns A property decorator function.
 *
 * @example
 * ```ts
 * import { IsEmail } from "class-validator";
 * import { NotMatch } from "@e12e/ts-omni/validation";
 *
 * class ChangeEmailDTO {
 *   @IsEmail()
 *   oldEmail: string;
 *
 *   @IsEmail()
 *   \@NotMatch("oldEmail")
 *   newEmail: string;
 * }
 * ```
 */
export function NotMatch(
  field: string,
  code?: string,
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return ValidateBy(
    {
      name: code ?? "notMatch",
      constraints: [field],
      validator: {
        validate: (value: string, args: ValidationArguments): boolean => {
          const relatedValue = (args.object as Record<string, unknown>)[field];
          return value !== relatedValue;
        },
        defaultMessage: buildMessage(
          (eachPrefix) => `${eachPrefix} $property must not match $constraint1`,
          validationOptions,
        ),
      },
    },
    validationOptions,
  );
}
