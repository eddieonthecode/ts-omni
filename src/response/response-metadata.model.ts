/**
 * Key-value metadata for API responses.
 * Used for pagination info, trace IDs, or any additional response context.
 *
 * @example
 * ```ts
 * const metadata: ResponseMetadata = {
 *   total: 150,
 *   page: 1,
 *   limit: 10,
 *   traceId: "abc-123-def-456",
 * };
 * ```
 */
export type ResponseMetadata = Record<string, string | number | boolean>;
