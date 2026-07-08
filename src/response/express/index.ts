import {
  CookieOptions as ExpressCookieOptions,
  Response as ExpressResponse,
} from "express";
import { Cookie } from "../cookie.model.js";
import { ApiResponse } from "../index.js";

/**
 * Maps a framework-agnostic Cookie to Express's CookieOptions and sets it on the response.
 */
function setCookie(res: ExpressResponse, cookie: Cookie): void {
  const expressOptions: ExpressCookieOptions = {
    path: cookie.options.path,
    domain: cookie.options.domain,
    maxAge: cookie.options.maxAge,
    secure: cookie.options.secure,
    httpOnly: cookie.options.httpOnly,
    sameSite: cookie.options.sameSite,
  };
  res.cookie(cookie.name, cookie.value, expressOptions);
}

/**
 * Sends an ApiResponse to an Express response object.
 *
 * Handles headers, cookies, redirects, and body serialization.
 *
 * @param response - The ApiResponse instance to send.
 * @param res - The Express response object.
 *
 * @example
 * ```ts
 * import { sendToExpress } from "@e12e/ts-omni/response/express";
 *
 * const response = ApiResponse.json({ success: true, data: user });
 * sendToExpress(response, res);
 * ```
 */
export function sendToExpress(response: ApiResponse, res: ExpressResponse): void {
  const init = response.getResponseInit();
  const body = response.getBody();
  const status = init.status ?? 200;
  const headers = init.headers ?? {};

  Object.entries(headers).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  init.cookies?.forEach((cookie) => {
    setCookie(res, cookie);
  });

  if (response.getIsRedirect()) {
    res.redirect(status, response.getRedirectUrl());
    return;
  }

  res.status(status);

  const isJson = Object.entries(headers).some(
    ([key, value]) =>
      key.toLowerCase() === "content-type" &&
      String(value).includes("application/json"),
  );

  if (isJson) {
    res.json(body);
    return;
  }

  res.send(body);
}
