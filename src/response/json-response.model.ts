import { ResponseError } from "./response-error.model.js";
import { ResponseMetadata } from "./response-metadata.model.js";

/**
 * Standard JSON response wrapper for API responses.
 *
 * @template T - The type of the data payload.
 *
 * @example
 * ```ts
 * const response: JsonResponse<User> = {
 *   success: true,
 *   status: 200,
 *   message: "User retrieved successfully",
 *   data: { id: 1, name: "John" },
 *   metadata: { traceId: "abc123" },
 * };
 * ```
 */
export type JsonResponse<T> = {
  /** Whether the request was successful. */
  success?: boolean;
  /** HTTP status code. */
  status?: number;
  /** Human-readable message describing the result. */
  message?: string;
  /** The response data payload. */
  data?: T;
  /** Error details if the request failed. */
  error?: ResponseError;
  /** Additional metadata (pagination info, trace IDs, etc.). */
  metadata?: ResponseMetadata;
};
