/**
 * Options for setting cookies on HTTP responses.
 * Framework-agnostic — adapters can map this to framework-specific types.
 */
export interface CookieOptions {
  /** The cookie path. */
  path?: string;
  /** The cookie domain. */
  domain?: string;
  /** Max age in milliseconds. */
  maxAge?: number;
  /** Whether the cookie is only sent over HTTPS. */
  secure?: boolean;
  /** Whether the cookie is inaccessible to client-side scripts. */
  httpOnly?: boolean;
  /** Controls whether the cookie is sent with cross-site requests. */
  sameSite?: "strict" | "lax" | "none";
}

/**
 * Represents a cookie to be set on an HTTP response.
 *
 * @example
 * ```ts
 * const cookie: Cookie = {
 *   name: "refresh_token",
 *   value: "rt_xyz789",
 *   options: {
 *     httpOnly: true,
 *     secure: true,
 *     maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
 *     sameSite: "strict",
 *   },
 * };
 * ```
 */
export interface Cookie {
  /** The cookie name. */
  name: string;
  /** The cookie value. */
  value: string;
  /** Cookie options for path, expiry, security, etc. */
  options: CookieOptions;
}
