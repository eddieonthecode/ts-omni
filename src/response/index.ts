import { transformObject } from "../util/index.js";
import { Cookie } from "./cookie.model.js";
import { JsonResponse } from "./json-response.model.js";
import { PaginatedResponse } from "./pagination-response.model.js";
import { ResponseInit } from "./response-init.model.js";
import { ResponseMetadata } from "./response-metadata.model.js";

export { ResponseError } from "./response-error.model.js";
export type { Cookie, JsonResponse, PaginatedResponse, ResponseInit, ResponseMetadata };

/**
 * A standardized Web-API-flavored wrapper for HTTP responses.
 * Encapsulates status, headers, cookies, and body payloads to ensure structural consistency.
 *
 * Framework-agnostic by default. Use `sentToExpress()` for Express integration
 * (import from `@e12e/ts-omni/response/express`).
 *
 * @example
 * // 1. Returning JSON with DTO transformation & Custom HTTP Status (201 Created)
 * const newUser = await userService.create(dto);
 * return ApiResponse.json(
 *    { success: true, data: newUser },
 *    { status: 201, resDTO: UserResponseDto }
 * );
 *
 * @example
 * // 2. Setting Secure HttpOnly Cookies on Login
 * return ApiResponse.json(
 *    { success: true, data: { accessToken: "sk_abc123" } },
 *    {
 *        status: 200,
 *        cookies: [
 *            {
 *                name: "refresh_token",
 *                value: "rt_xyz789",
 *                options: {
 *                    httpOnly: true,
 *                    secure: true,
 *                    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
 *                }
 *            }
 *        ]
 *    }
 * );
 *
 * @example
 * // 3. Clearing Cookies on Logout
 * return ApiResponse.json(
 *    { success: true },
 *    {
 *        status: 200,
 *        cookies: [
 *            {
 *                name: "refresh_token",
 *                value: "",
 *                options: { maxAge: 0, httpOnly: true } // Immediately expires the cookie
 *            }
 *        ]
 *    }
 * );
 *
 * @example
 * // 4. Triggering a 301 Permanent Redirection
 * return ApiResponse.redirect("https://example.com/new-dashboard", { status: 301 });
 *
 * @example
 * // 5. Dispensing Raw HTML
 * return ApiResponse.html("<h1>Welcome back!</h1>", { status: 200 });
 */
export class ApiResponse {
  private responseInit: ResponseInit;
  private body: unknown;

  private isRedirect: boolean = false;
  private redirectUrl: string = "";

  /**
   * Constructs a new standalone instance of ApiResponse.
   * @param body The payload data (object, string, buffer, or null).
   * @param init Custom configurations including status, headers, and cookies.
   */
  constructor(body: unknown, init: ResponseInit = {}) {
    this.body = body;
    this.responseInit = {
      ...init,
      status: init.status ?? 200,
      headers: init.headers ?? {},
    };
  }

  /**
   * Instantiates an ApiResponse formatted specifically for JSON payloads.
   * Automatically executes DTO structural mutations if `resDTO` is present.
   *
   * @param body - Coded response schema adhering to the generic JsonResponse wrapper.
   * @param init - Optional initialization options for status, cookies, and custom headers.
   */
  public static json(
    body: JsonResponse<any>,
    init: ResponseInit & { resDTO?: new () => unknown } = {},
  ): ApiResponse {
    body.success = body.success ?? true;

    if (init.resDTO) {
      body.data = transformObject(init.resDTO, body.data);
    }

    const headers = { ...(init.headers ?? {}) };
    const hasContentType = Object.keys(headers).some(
      (k) => k.toLowerCase() === "content-type",
    );

    if (!hasContentType) {
      headers["Content-Type"] = "application/json";
    }

    return new ApiResponse(body, { ...init, headers });
  }

  /**
   * Instantiates an ApiResponse dedicated to triggering browser-level redirects.
   *
   * @param url - Target destination route or fully-qualified web URL.
   * @param init - Optional configuration. Status defaults to 302 if unassigned.
   */
  public static redirect(url: string, init: ResponseInit = {}): ApiResponse {
    const headers = {
      ...(init?.headers ?? {}),
      Location: url,
    };

    const response = new ApiResponse(null, {
      ...init,
      status: init?.status ?? 302,
      headers,
    });

    response.isRedirect = true;
    response.redirectUrl = url;

    return response;
  }

  /**
   * Instantiates an ApiResponse configured to stream native text/html structures.
   *
   * @param body - Raw HTML content template or string.
   * @param init - Optional initialization options for status, cookies, and headers.
   */
  public static html(body: string, init: ResponseInit = {}): ApiResponse {
    const headers = { ...(init.headers ?? {}) };
    const hasContentType = Object.keys(headers).some(
      (k) => k.toLowerCase() === "content-type",
    );

    if (!hasContentType) {
      headers["Content-Type"] = "text/html; charset=utf-8";
    }

    return new ApiResponse(body, { ...init, headers });
  }

  /**
   * Appends or updates metadata fields nested within the response body.
   *
   * @param metadata - Key-value tracking records or pagination offsets to merge.
   * @returns The active ApiResponse instance to facilitate method chaining.
   *
   * @example
   * const response = ApiResponse.json({ success: true, data: products });
   * response.setMetadata({ total: "150", page: "1", limit: "10" });
   * return response.setMetadata({ traceId: "err_9921" });
   */
  public setMetadata(metadata: ResponseMetadata): this {
    if (
      this.body &&
      typeof this.body === "object" &&
      !Array.isArray(this.body)
    ) {
      const currentBody = this.body as Record<string, unknown>;

      const oldMetadata =
        currentBody.metadata && typeof currentBody.metadata === "object"
          ? { ...(currentBody.metadata as Record<string, unknown>) }
          : {};

      currentBody.metadata = {
        ...oldMetadata,
        ...metadata,
      };
    }

    return this;
  }

  /** Whether this response is a redirect. */
  public getIsRedirect(): boolean {
    return this.isRedirect;
  }

  /** The redirect URL (if this is a redirect response). */
  public getRedirectUrl(): string {
    return this.redirectUrl;
  }

  /** The response body payload. */
  public getBody(): unknown {
    return this.body;
  }

  /** The response init configuration. */
  public getResponseInit(): ResponseInit {
    return this.responseInit;
  }
}
