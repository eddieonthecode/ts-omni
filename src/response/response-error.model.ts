/**
 * Structured error object for API error responses.
 * Contains error message, type, and optional field-level validation errors.
 *
 * @example
 * ```ts
 * const error = new ResponseError({
 *   message: "Validation failed",
 *   type: "VALIDATION_ERROR",
 *   fields: [
 *     { field: "email", errors: { is_email: "email must be an email" } },
 *   ],
 * });
 * ```
 */
export class ResponseError {
  /** Human-readable error message. */
  message?: string;
  /** Error type/category (e.g., "VALIDATION_ERROR", "NOT_FOUND"). */
  type?: string;
  /** Field-level validation errors. */
  fields?: { field: string; errors: Record<string, string> }[];

  /**
   * Creates a new ResponseError instance.
   * @param error - Partial error object to initialize from.
   */
  constructor(error?: Partial<ResponseError>) {
    if (error) {
      this.message = error.message;
      this.type = error.type;
      this.fields = error.fields;
    }
  }
}
