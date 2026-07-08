import {
  buildMessage,
  matches,
  ValidateBy,
  ValidationOptions,
} from "class-validator";

/**
 * A custom `class-validator` decorator that validates a string property
 * against a regular expression pattern with a named error code.
 *
 * @param pattern - The regular expression pattern to validate against.
 * @param code - The error code name for the validation constraint (used in error output).
 * @param validationOptions - Optional class-validator validation options.
 * @returns A property decorator function.
 *
 * @example
 * ```ts
 * import { MatchesRegex } from "@e12e/ts-omni/validation";
 *
 * const PHONE_REGEX = /^\+?[1-9]\d{1,14}$/;
 *
 * class UserDTO {
 *   \@MatchesRegex(PHONE_REGEX, "invalid_phone_format")
 *   phone: string;
 * }
 * ```
 */
export function MatchesRegex(
  pattern: RegExp,
  code: string,
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return ValidateBy(
    {
      name: code,
      constraints: [pattern],
      validator: {
        validate: (value: string): boolean => {
          return matches(value, pattern as RegExp);
        },
        defaultMessage: buildMessage(
          () => `$property must match regex $constraint1`,
          validationOptions,
        ),
      },
    },
    validationOptions,
  );
}
