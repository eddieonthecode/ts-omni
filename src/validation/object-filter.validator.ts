/**
 * Configuration for a single filterable field.
 * Specifies which operators are allowed for the field.
 */
export interface FilterFieldConfig {
  /** List of allowed operator names (e.g., "eq", "contains", "in"). */
  operators: string[];
}

/**
 * Configuration for validating object filters.
 * Controls which fields are allowed, which operators are permitted,
 * and limits on filter depth and condition count.
 */
export interface FilterConfig {
  /** Whitelist of fields and their allowed operators. If defined, only these fields are permitted. */
  fields?: Record<string, FilterFieldConfig>;
  /** Blacklist of field names that are always rejected. Checked before the whitelist. */
  blockFields?: string[];
  /** Maximum allowed nesting depth for AND/OR logical operators. */
  maxDepth?: number;
  /** Maximum number of conditions allowed in a single AND/OR array. */
  maxConditions?: number;
}

/**
 * Result of a filter validation operation.
 */
export interface FilterValidationResult {
  /** Whether the filter is valid (no errors). */
  valid: boolean;
  /** List of error messages describing validation failures. */
  errors: string[];
}

/**
 * Validates a filter object against a configuration to ensure only allowed
 * fields and operators are used, with depth and condition count limits.
 *
 * This function is useful for securing user-provided filter inputs
 * in API endpoints.
 *
 * @param filter - The filter object to validate.
 * @param config - The validation configuration specifying allowed fields, operators, and limits.
 * @returns A validation result with `valid` flag and list of `errors`.
 *
 * @example
 * ```ts
 * import { validateObjectFilter } from "@e12e/ts-omni/validation";
 *
 * const config = {
 *   fields: {
 *     status: { operators: ["eq", "neq"] },
 *     name: { operators: ["contains", "startsWith"] },
 *   },
 *   maxDepth: 3,
 *   maxConditions: 5,
 * };
 *
 * const filter = {
 *   status: { eq: "active" },
 *   OR: [
 *     { name: { contains: "john" } },
 *     { name: { contains: "jane" } },
 *   ],
 * };
 *
 * const result = validateObjectFilter(filter, config);
 * // { valid: true, errors: [] }
 *
 * const invalidFilter = {
 *   email: { eq: "test@example.com" }, // "email" is not in whitelist
 * };
 *
 * const invalidResult = validateObjectFilter(invalidFilter, config);
 * // { valid: false, errors: ['Field "email" is not allowed'] }
 * ```
 */
export function validateObjectFilter(
  filter: Record<string, any>,
  config: FilterConfig,
): FilterValidationResult {
  const errors: string[] = [];

  function validate(obj: Record<string, any>, depth: number): void {
    if (config.maxDepth && depth > config.maxDepth) {
      errors.push(`Filter depth exceeded max (${config.maxDepth})`);
      return;
    }

    for (const [key, value] of Object.entries(obj)) {
      if (key === 'AND' || key === 'OR') {
        if (!Array.isArray(value)) {
          errors.push(`"${key}" must be an array`);
          continue;
        }

        if (config.maxConditions && value.length > config.maxConditions) {
          errors.push(`"${key}" exceeded max conditions (${config.maxConditions})`);
        }

        value.forEach((item) => validate(item, depth + 1));
        continue;
      }

      if (config.blockFields?.includes(key)) {
        errors.push(`Field "${key}" is not allowed`);
        continue;
      }

      const fieldConfig = config.fields?.[key];
      if (config.fields && !fieldConfig) {
        errors.push(`Field "${key}" is not allowed`);
        continue;
      }

      if (!fieldConfig) {
        continue;
      }

      const allowedOps = fieldConfig.operators;

      if (typeof value !== 'object' || value === null) {
        errors.push(`"${key}" must be an object with operators`);
        continue;
      }

      for (const op of Object.keys(value)) {
        if (!allowedOps.includes(op)) {
          errors.push(`Operator "${op}" is not allowed for "${key}"`);
        }
      }
    }
  }

  validate(filter, 0);

  return {
    valid: errors.length === 0,
    errors,
  };
}
