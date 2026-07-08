import { Cookie } from "./cookie.model.js";

/**
 * Configuration options for HTTP responses.
 * Used to set status code, headers, and cookies.
 *
 * @example
 * ```ts
 * const init: ResponseInit = {
 *   status: 201,
 *   headers: { "X-Custom-Header": "value" },
 *   cookies: [{
 *     name: "session_id",
 *     value: "abc123",
 *     options: { httpOnly: true, secure: true },
 *   }],
 * };
 * ```
 */
export type ResponseInit = {
  /** Cookies to set on the response. */
  cookies?: Cookie[];
  /** HTTP status code (defaults to 200). */
  status?: number;
  /** Response headers to set. */
  headers?: Record<string, string>;
};
